// @vitest-environment jsdom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { FeedbackProvider } from "@/components/feedback"
import { InvestmentsManager } from "@/components/investments-manager"
import { formatCurrency, formatDate } from "@/lib/finance"
import { messages } from "@/lib/i18n"
import type { PortfolioData } from "@/lib/planning-types"

const state = vi.hoisted(() => ({
  request: vi.fn(),
  userId: "investor",
  trades: [] as PortfolioData["trades"],
}))
const { request } = state
vi.mock("@/components/auth-provider", () => ({ useAuth: () => ({ user: { id: state.userId } }) }))
vi.mock("@/components/page-insights", () => ({ PageInsights: () => null }))
vi.mock("@/lib/client-api", async (original) => ({
  ...await original<object>(),
  requestJson: state.request,
}))
vi.mock("@/lib/use-remote-data", () => ({
  useRemoteData: () => ({
    data: {
      accounts: [{ id: 1, name: "Sekuritas", balance: 5000000, availableCash: 5000000 }],
      holdings: [],
      trades: state.trades,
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
  window.localStorage.clear()
  state.userId = "investor"
  state.trades = []
  request.mockReset().mockResolvedValue({ failures: [] })
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
})

async function openDialog(label = messages.id.recordTrade) {
  await act(async () => root.render(<FeedbackProvider><InvestmentsManager /></FeedbackProvider>))
  const trigger = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === label || button.getAttribute("aria-label") === label,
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

async function saveTaxRates(buy: string, sell = "") {
  const settings = await openDialog(messages.id.tradeTaxSettings)
  await fill(settings, "buy-tax-rate", buy)
  await fill(settings, "sell-tax-rate", sell)
  await act(async () => settings.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())
}

async function selectTradeOption(dialog: HTMLElement, field: string, label: string) {
  const trigger = dialog.querySelector<HTMLButtonElement>(`button[id$="-${field}"]`)!
  await act(async () => trigger.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  ))
  const option = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (item) => item.textContent === label,
  )!
  await act(async () => option.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  ))
}

it("records a fractional lot purchase at the equivalent per-share price", async () => {
  const dialog = await openDialog()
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
  const dialog = await openDialog()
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
  const dialog = await openDialog()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "2")
  await fill(dialog, "price", "800000")

  await selectTradeOption(dialog, "price-unit", messages.id.perShare)
  expect(dialog.textContent).toContain(messages.id.pricePerShare)
  const submit = dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!
  expect(submit.disabled).toBe(true)

  await fill(dialog, "price", "8000.0001")
  await act(async () => submit.click())
  const tradeRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(JSON.parse(tradeRequest?.[1].body)).toMatchObject({ lots: "2", price: "8000.0001" })
})

it("applies the saved purchase tax after remounting and recalculates it when the lot count changes", async () => {
  await saveTaxRates("0,1555", "0,3")
  await act(async () => root.unmount())
  root = createRoot(container)
  const dialog = await openDialog()
  expect(dialog.querySelector('input[id$="-tax-rate"]')).toBeNull()
  await fill(dialog, "symbol", "BBCA")
  await fill(dialog, "lots", "1.5")
  await fill(dialog, "price", "500000,05")
  await fill(dialog, "fees", "1500,25")
  expect(dialog.textContent).toContain(messages.id.additionalTradingFees)

  const summary = dialog.querySelector('[role="status"]')!
  const taxLabel = messages.id.purchaseTaxApplied.replace("{rate}", "0,1555%")
  const initialTaxLine = taxLabel + " " + formatCurrency(1166.25, "id")
  expect(summary.textContent).toContain(initialTaxLine)

  await fill(dialog, "lots", "2")
  expect(summary.textContent).not.toContain(initialTaxLine)
  expect(summary.textContent).toContain(taxLabel + " " + formatCurrency(1555, "id"))
  expect(summary.textContent).toContain(formatCurrency(-1003055.35, "id"))
  await act(async () => dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())

  const tradeRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(JSON.parse(tradeRequest?.[1].body)).toMatchObject({ lots: "2", fees: "3055.25" })

  const nextTrade = await openDialog()
  expect(nextTrade.textContent).toContain(messages.id.additionalTradingFees)
})

it.each([["buy", "-1"], ["sell", "100.0001"], ["sell", "0,12345"]])(
  "blocks an invalid %s tax rate (%s)", async (side, rate) => {
    const dialog = await openDialog(messages.id.tradeTaxSettings)
    await fill(dialog, side + "-tax-rate", rate)

    expect(dialog.querySelector(`input[id$="-${side}-tax-rate"]`)?.getAttribute("aria-invalid")).toBe("true")
    expect(dialog.textContent).toContain(messages.id.tradeTaxRateInvalid)
    expect(dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true)
  },
)

it("keeps the tax setting separate between users and lets the owner clear it", async () => {
  await saveTaxRates("0,2", "0,3")
  state.userId = "another-investor"
  const settings = await openDialog(messages.id.tradeTaxSettings)
  expect(settings.querySelector<HTMLInputElement>('input[id$="-buy-tax-rate"]')?.value).toBe("")
  expect(settings.querySelector<HTMLInputElement>('input[id$="-sell-tax-rate"]')?.value).toBe("")
  await act(async () => [...settings.querySelectorAll("button")].find(
    (button) => button.textContent === messages.id.cancel,
  )!.click())

  state.userId = "investor"
  await saveTaxRates("", "0,3")
  const trade = await openDialog()
  expect(trade.textContent).toContain(messages.id.tradingFees)
  await selectTradeOption(trade, "side", messages.id.sell)
  expect(trade.textContent).toContain(messages.id.additionalTradingFees)
})

it("keeps the recorded fees when editing a purchase after setting a default tax rate", async () => {
  state.trades = [{
    id: 4, accountId: 1, symbol: "BBCA", side: "buy", shares: 100,
    price: 5000, fees: 800, date: "2026-01-01", note: "",
  }]
  await saveTaxRates("0,2", "0,3")
  const history = [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find(
    (tab) => tab.textContent === messages.id.tradeHistory,
  )!
  await act(async () => history.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })))
  const trade = await openDialog(messages.id.edit + " BBCA")
  expect(trade.textContent).toContain(messages.id.tradingFees)
  await act(async () => trade.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())
  const update = request.mock.calls.find(([url]) => url === "/api/investments/trades/4")
  expect(JSON.parse(update?.[1].body)).toMatchObject({ fees: "800" })
})

it("preserves a previously saved purchase tax and deducts the new sale tax from proceeds", async () => {
  window.localStorage.setItem("finance-tracker:purchase-tax:investor", "0.2")
  const settings = await openDialog(messages.id.tradeTaxSettings)
  expect(settings.querySelector<HTMLInputElement>('input[id$="-buy-tax-rate"]')?.value).toBe("0.2")
  expect(settings.querySelector<HTMLInputElement>('input[id$="-sell-tax-rate"]')?.value).toBe("")
  await fill(settings, "sell-tax-rate", "0,3")
  await act(async () => settings.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())

  const sale = await openDialog()
  await selectTradeOption(sale, "side", messages.id.sell)
  await fill(sale, "symbol", "BBCA")
  await fill(sale, "lots", "2")
  await fill(sale, "price", "5000")
  await fill(sale, "fees", "500")
  const summary = sale.querySelector('[role="status"]')!
  const saleTaxLabel = messages.id.saleTaxApplied.replace("{rate}", "0,3%")
  expect(summary.textContent).toContain(saleTaxLabel + " " + formatCurrency(3000, "id"))
  expect(summary.textContent).toContain(formatCurrency(996500, "id"))
  await act(async () => sale.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())
  const saleRequest = request.mock.calls.find(([url]) => url === "/api/investments/trades")
  expect(JSON.parse(saleRequest?.[1].body)).toMatchObject({ side: "sell", fees: "3500.00" })
})

it("explains when automatic tax and fees would consume all sale proceeds", async () => {
  await saveTaxRates("", "100")
  const sale = await openDialog()
  await selectTradeOption(sale, "side", messages.id.sell)
  await fill(sale, "symbol", "BBCA")
  await fill(sale, "lots", "1")
  await fill(sale, "price", "5000")
  expect(sale.querySelector('[role="alert"]')?.textContent).toContain(messages.id.saleChargesTooHigh)
  expect(sale.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true)
})
