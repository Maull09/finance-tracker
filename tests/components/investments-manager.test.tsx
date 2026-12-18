// @vitest-environment jsdom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { FeedbackProvider } from "@/components/feedback"
import { InvestmentsManager } from "@/components/investments-manager"
import { formatCurrency, formatDate } from "@/lib/finance"
import { messages } from "@/lib/i18n"

const { request } = vi.hoisted(() => ({ request: vi.fn() }))
vi.mock("@/components/page-insights", () => ({ PageInsights: () => null }))
vi.mock("@/lib/client-api", async (original) => ({
  ...await original<object>(),
  requestJson: request,
}))
vi.mock("@/lib/use-remote-data", () => ({
  useRemoteData: () => ({
    data: {
      accounts: [{ id: 1, name: "Sekuritas", balance: 5000000, availableCash: 5000000 }],
      holdings: [],
      trades: [],
      watchlist: [],
      totals: { costBasis: 0, marketValue: 0, unrealizedGain: 0, realizedGain: 0, unpricedCount: 0 },
    },
  }),
}))
vi.mock("@/components/language-provider", () => ({
  useLanguage: () => ({
    locale: "id",
    t: (key: string, values: Record<string, string | number> = {}) =>
      Object.entries(values).reduce(
        (text, [name, value]) => text.replaceAll("{" + name + "}", String(value)),
        messages.id[key] ?? key,
      ),
    formatCurrency: (amount: number) => formatCurrency(amount, "id"),
    formatDate: (date: string) => formatDate(date, "id"),
  }),
}))

let root: Root
let container: HTMLDivElement

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  HTMLElement.prototype.scrollIntoView = vi.fn()
  request.mockReset().mockResolvedValue({ failures: [] })
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
})

async function openTrade() {
  await act(async () => root.render(<FeedbackProvider><InvestmentsManager /></FeedbackProvider>))
  const trigger = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === messages.id.recordTrade,
  )!
  await act(async () => trigger.click())
  return document.querySelector<HTMLElement>('[role="dialog"]')!
}

async function fill(dialog: HTMLElement, field: string, value: string) {
  const input = dialog.querySelector<HTMLInputElement>(`input[id$="-${field}"]`)!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value)
    input.dispatchEvent(new Event("input", { bubbles: true }))
  })
}

it("records a fractional lot purchase at the equivalent per-share price", async () => {
  const dialog = await openTrade()
  expect(dialog.textContent).toContain(messages.id.pricePerLot)
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "1.25")
  await fill(dialog, "price", "800000,37")
  await fill(dialog, "fees", "2500,50")
  expect(dialog.textContent).toContain("125 lembar saham")
  expect(dialog.textContent).toContain(formatCurrency(-1002500.96, "id"))

  await act(async () => dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())
  const tradeRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(tradeRequest?.[1].method).toBe("POST")
  expect(JSON.parse(tradeRequest?.[1].body)).toMatchObject({
    side: "buy",
    lots: "1.25",
    price: "8000.0037",
    fees: "2500,50",
  })
})

it("rejects a price per lot with more than two decimals", async () => {
  const dialog = await openTrade()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "1")
  await fill(dialog, "price", "800000,371")
  expect(dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true)
  await act(async () => {
    dialog.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  })
  expect(request.mock.calls.some(([url]) => url === "/api/investments/trades")).toBe(false)
})

it("lets buyers switch to price per share without reusing the lot price", async () => {
  const dialog = await openTrade()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "2")
  await fill(dialog, "price", "800000")

  const priceUnit = dialog.querySelector<HTMLButtonElement>('button[id$="-price-unit"]')!
  await act(async () => priceUnit.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  ))
  const option = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (item) => item.textContent === messages.id.perShare,
  )!
  await act(async () => option.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  ))
  expect(dialog.textContent).toContain(messages.id.pricePerShare)
  const submit = dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!
  expect(submit.disabled).toBe(true)

  await fill(dialog, "price", "8000.0001")
  await act(async () => submit.click())
  const tradeRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(JSON.parse(tradeRequest?.[1].body)).toMatchObject({ lots: "2", price: "8000.0001" })
})

it("recalculates percentage tax when the lot count changes and saves it with additional fees", async () => {
  const dialog = await openTrade()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "1.5")
  await fill(dialog, "price", "500000,05")
  await fill(dialog, "tax-rate", "0,1555")
  await fill(dialog, "fees", "1500,25")
  expect(dialog.textContent).toContain(messages.id.additionalTradingFees)

  const summary = dialog.querySelector('[role="status"]')!
  const initialTaxLine = messages.id.purchaseTax + " " + formatCurrency(1166.25, "id")
  expect(summary.textContent).toContain(initialTaxLine)

  await fill(dialog, "lots", "2")
  expect(summary.textContent).not.toContain(initialTaxLine)
  expect(summary.textContent).toContain(messages.id.purchaseTax + " " + formatCurrency(1555, "id"))
  expect(summary.textContent).toContain(formatCurrency(-1003055.35, "id"))
  await act(async () => dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())

  const tradeRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(JSON.parse(tradeRequest?.[1].body)).toMatchObject({ lots: "2", fees: "3055.25" })
})

it.each(["-1", "100.0001", "0,12345"])("blocks invalid purchase tax rates (%s)", async (rate) => {
  const dialog = await openTrade()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "1")
  await fill(dialog, "price", "500000")
  await fill(dialog, "tax-rate", rate)

  expect(dialog.querySelector('input[id$="-tax-rate"]')?.getAttribute("aria-invalid")).toBe("true")
  expect(dialog.textContent).toContain(messages.id.purchaseTaxRateInvalid)
  expect(dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true)
})
