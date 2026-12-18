# Finance Tracker Design System

Status: active

## Purpose

Finance Tracker helps one person record, review, and plan their money in IDR. The interface must make balances, changes, warnings, and next actions easy to scan on desktop and mobile. It should feel calm and precise, never promotional or ornamental.

## Foundations

### Colour

Use the blue-led palette below. It replaces the previous teal treatment throughout the product.

| Token | Value | Use |
| --- | --- | --- |
| Brand | `#0052FF` | Primary actions, selected navigation, data emphasis |
| Brand active | `#003ECC` | Hover and active states; linked text |
| Brand soft | `#EEF3FF` | Selected rows and low-emphasis blue surfaces |
| Brand border | `#C9D8FF` | Blue notices and selected-control borders |
| Ink | `#0A0B0D` | Headings, amounts, and primary text |
| Body | `#5B616E` | Supporting copy |
| Muted | `#7C828A` | Tertiary metadata only |
| Hairline | `#DEE1E6` | Borders and dividers |
| Canvas | `#F7F7F7` | Application background |
| Surface | `#FFFFFF` | Cards, menus, and form controls |
| Positive | `#047857` | Income and favourable changes |
| Warning | `#B45309` | Approaching limits and incomplete data |
| Negative | `#BE123C` | Losses, overdue amounts, and destructive actions |

Do not introduce teal for status, navigation, controls, or charts. Colour reinforces meaning; labels, signs, and amounts must still communicate the state without colour.

### Appearance

Assumption: users want a comfortable view for recording and reviewing finances in different lighting. Provide a labelled appearance selector in the dashboard and public headers with Light, Dark, and System options in both languages. Default to System, remember the choice in this browser, follow device changes only in System mode, and apply the saved appearance before the page paints. Changing appearance affects presentation only. Keep native controls, dialogs, chart tooltips, errors, and financial status colours readable in both modes; preserve visible keyboard focus and 44px controls.

Dark mode retains Geist, the existing layout, quiet borders, and blue primary actions. Use Canvas `#101318`, Surface `#191E26`, Ink `#F1F3F7`, Body `#AFB8C6`, Hairline `#3F4B5F`, selected blue surface `#1B2D50`, selected/link text `#A8C4FF`, Positive `#6EE7B7`, Warning `#FCD34D`, and Negative `#FDA4AF`. Financial amounts remain the visual anchor. Status backgrounds use subdued matching dark tones, and chart labels, grid lines, and tooltips follow semantic tokens. Primary action backgrounds stay `#0052FF` with white text and `#003ECC` on hover. Avoid a theme-switch animation or a bright loading flash.

### Typography

Use the locally loaded Geist family for all interface text. It keeps screens compact and legible while matching the existing application stack.

| Role | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| Page title | 30px / 36px desktop; 24px / 30px mobile | 600 | Page-level task |
| Section title | 20px / 28px | 600 | Cards and grouped information |
| Body | 14px / 22px | 400 | Descriptions and controls |
| Supporting text | 12px / 18px | 400–500 | Dates, hints, and metadata |
| Financial figure | 20–30px / 1.15 | 600 | Amounts; always use tabular numerals |

Use sentence case. Keep supporting copy short, concrete, and action-oriented. English and Indonesian must convey the same intent.

Indonesian currency displays use a nonbreaking space after `Rp` (for example, `Rp 1.299.162`), with the existing decimal precision preserved. Month selectors use translated month names and a separate year control, so the selected application language determines their labels rather than the browser's native month-input language. Keep period labels visible and preserve each page's allowed date range.

All IDR money fields accept up to two decimal places, using either a comma or a dot as the decimal separator without thousands separators (for example `243060,44`). Use a decimal keyboard, retain the raw input while editing, preview the localized IDR value, and reject extra decimal places rather than rounding them. Transactions, account opening balances, budgets, debts and payments, goals and contributions, sinking funds and allocations, recurring schedules and actual recordings, simulations, stock fees, AI drafts and receipts, and financial-health inputs preserve cents through validation, storage, balances, limits, and reports. Positive amounts start at 0.01 IDR; existing zero/negative permissions and maximum limits stay unchanged. Share the money-input control and keep its hint associated with the input. Stock prices keep four-decimal precision and lot quantities keep their separate precision rules.

Account reconciliation accepts zero, negative balances, and up to two decimals with either decimal separator. Show a localized balance preview and a short input hint. Preserve cents when comparing actual and recorded balances, and retain the entered value after failure. Reconciliation stores a comparison only; it never adjusts transactions or account opening balances.

Stock purchase forms default to price per lot for new records and offer price per share as an option. Keep the price unit visible beside the amount and show the share quantity and cash impact before saving. Lot prices support two decimal places and convert to the equivalent four-decimal price per share. Place separate optional purchase and sale tax rates in the Investments page actions. Save the rates per signed-in user in the current browser, accept up to four decimal places, and apply the corresponding rate to each new trade. Show the applied rate, trade subtotal, calculated tax, and cash impact in IDR before saving. Label manual fees as additional when applying a rate. Show recorded fees when editing an existing trade.

### Gold and foreign-currency balances

Gold and foreign-currency accounts belong beside IDR accounts, under a distinct labelled section. The user records pure-gold grams or original currency units (USD, SGD, EUR, JPY, MYR, SAR, THB); the app shows the original quantity and its estimated IDR value together. Use the existing Geist type, blue actions, quiet card borders, and semantic feedback. Keep forms stacked on phones and show persistent unit labels, precision hints, localized previews, price source, and quote time. Gold supports six fractional gram digits; FX supports two decimals, except whole-unit JPY. Native amounts never change when rates refresh.

Balance updates append dated quantity snapshots. Currency/type is immutable once created. Gold spot prices are converted from USD per troy ounce to IDR per gram; FX uses daily reference rates. Refresh on dashboard entry, after balance changes, and every 15 minutes while the dashboard is open; respect each provider's cache period and offer a labelled manual refresh. Missing prices display an unavailable value and make total net worth incomplete; old available prices retain their date and show a stale-data warning. Include visible rate-provider attribution. Explain that reference values can differ from physical-gold sale prices and bank exchange rates.

These accounts are valued assets, outside the spendable IDR transaction ledger. Quantity corrections and price changes do not create income, expenses, transfers, or stock trades. Include their IDR values in net worth and financial-health assets; only valued foreign currency contributes to liquid assets. Projections hold their current reference value constant. Historical analysis uses the last balance snapshot and last quote on or before the selected date, without using later data. Deleting an account explicitly confirms deletion of its quantity history.

### Spacing, shape, and elevation

- Use a 4px rhythm: `4, 8, 12, 16, 24, 32, 48, 64`.
- Use 8px radius for controls and 12px radius for cards and notices.
- Use 1px `Hairline` borders to group information. Avoid decorative gradients and heavy shadows.
- Keep primary controls at least 44px high. Align labels, fields, and related actions on their control edge at desktop widths; stack them with clear gaps on narrow screens.
- Use a 150–200ms colour transition for direct interaction only. Respect reduced-motion preferences.

## Components and states

- **Landing:** Use a left-aligned, compact value proposition alongside the real report component with explicitly labelled example data. Follow with a concise feature overview, a three-action getting-started sequence, and native FAQ disclosures. Keep the same active, blue-led theme throughout.
- **Navigation:** Group destinations into everyday records, planning, and analysis without changing their names or hash destinations. Make the selected page visible, and keep account management near account balances.
- **Touch and keyboard:** Buttons, navigation, tabs, and dialog-close controls have at least a 44px touch target. Dialog headings reserve space for the close control; scrollable tables expose a labelled, keyboard-focusable region.
- **Page actions:** Align filters and actions on their bottom edge. Actions named Add open the relevant form; empty states show an available next action. Amounts wrap inside their containers rather than widening the page.
- **Content:** Explain financial consequences at the action: transfers preserve total cash, allocations keep cash in their account, and payments affect recorded balances. Use a specific saving or calculating state appropriate to the task.

- **Primary button:** Brand background, white text, Brand active on hover.
- **Secondary button:** Surface with Hairline border; use for a related alternative.
- **Selected navigation and summary:** Brand soft background with Brand active text.
- **Forms:** Show a persistent, visible label. Place hint text below its field. Keep submission feedback near the action.
- **Cards:** Surface background, Hairline border, quiet structure. Financial figures are the visual anchor.
- **Charts:** Lead with Brand. Use Positive and Negative for income and expense or gains and losses. Use neutral blue-grey values for remaining series.

## Product behaviour and content

### AI assistant

When AI is disabled by server configuration, disable its navigation and receipt action before mounting chat or upload controls. Direct chat links show the existing localized disabled message without fetching conversations. Saved transaction drafts remain available for review and confirmation. Omit contextual insight panels before mounting their request and polling lifecycle when either AI or its queue is disabled; do not flash a loading or retry state for a deliberately disabled feature.

The AI assistant page contains conversation history and chat only. Receipt upload belongs to Transactions, beside the manual transaction action. Chat and receipt images can produce editable transaction drafts; review and confirmation belong to Transactions. Only a visible Confirm transaction action changes the financial record. Pending drafts remain available there after reloading. Assumption: one receipt creates one expense using its final IDR total, rather than separate line-item transactions.

Use the existing Geist typography, Brand `#0052FF`, Ink `#0A0B0D`, Surface `#FFFFFF`, Canvas `#F7F7F7`, and Hairline `#DEE1E6`. Place conversation history beside the selected conversation on wide screens and above it on mobile. Keep messages left aligned, with quiet blue emphasis for the user's messages. Link chat-generated drafts to Transactions. Use a scrollable receipt dialog for upload and immediate review, and show pending AI drafts on Transactions for later review. Emphasize the IDR amount and explain the balance consequence beside confirmation. Show reading, replying, saving, missing fields, rejected drafts, and service failures near their actions. Preserve unsent text and selected images after failure. Unknown receipt dates and amounts require user input rather than invented values.

The dashboard is a working financial record: accounts feed balances, transactions feed budgets and reports, and planning views estimate future changes without altering recorded transactions. Feedback must state what changed, what failed, and the available next action.

Use concise copy that names the user task. Prefer “Update daily prices” over implementation details, and “Add budget” over generic verbs. Avoid defensive technical caveats in routine UI; present data date, error state, or incompleteness only where it changes a financial decision.

Describe what a feature calculates or changes directly, in both languages. State projection inputs, allocation behaviour, and permanent deletion consequences in plain terms. Keep financial warnings specific and actionable.

Transaction groups collect records for a named activity, such as a trip, across spending categories. Each transaction has one optional group. Show group spending totals and transaction counts for the full filtered period, with an action to view the group's records. Use the existing blue selection treatment, Geist typography, quiet borders, and stacked layouts on mobile; keep amounts prominent and group names able to wrap.

Transaction categorization uses a main category and one optional subcategory, for example Drinks / Coffee. Assumption: users want consistent everyday categories on desktop and mobile without having to configure a taxonomy. Show labelled category and subcategory controls in that order, reset the subcategory when its parent or transaction type changes, and disable it until the chosen category has options. Show the subcategory below the main category in transaction history and support exact filters for both. Budgets and reports continue to total the main category, including all its subcategories. Debt and receivable categories classify cash flow only; explain that outstanding balances and linked payments belong in Debts & receivables. Preserve historical categories and records. Use existing Geist, blue tokens, quiet borders, 44px controls, and stacked mobile forms.

Everyday expenses also offer Laundry, Clothing, Everyday essentials, and Other goods as main categories. Use specific optional subcategories for laundry services, clothing types, consumable household supplies, and miscellaneous goods. Keep existing Shopping / Clothing and Household classifications available; adding these choices never reclassifies past transactions or moves budget totals automatically.

Within group cards, expenses and available income use matching label-and-amount blocks: small muted labels above equally prominent tabular amounts, Negative for expenses and Positive for income. Place the blocks side by side only when the card has enough width; otherwise stack them. Keep the view-transactions action aligned at the bottom of each card.

### Recording calendar occurrences

Planning keeps Record now available for any schedule with a pending occurrence, including the next weekly or monthly period after the current one was recorded early. Do not label an active schedule as having no pending occurrences merely because its next date falls beyond the beginning of next month. Completed finite schedules remain unavailable for duplicate recording.

The actual amount defaults to the scheduled amount and can be edited for the selected occurrence only. Label the scheduled amount as a reference and show a separate, required actual amount in whole IDR, with a formatted currency preview. Explain that account balances and reports use this actual amount while the schedule amount stays unchanged. Preserve the entered amount as well as dates after a failed save.

Assumption: users want to record a recurring income, expense, or transfer when it actually happens, including before or after its planned date. Show Record now beside pending recurring events in the calendar agenda. Use a compact, scrollable confirmation dialog with the scheduled date, amount, transaction type, and a labelled actual transaction date defaulting to today in Jakarta. The actual date may be today or a past date. Explain that saving changes account balances on the actual date and completes only the selected occurrence. Keep the scheduled date fixed when opening a calendar event; Planning also lets the user choose the occurrence date. Preserve entered dates after failure, disable submission while saving, and show localized success/error feedback. Use existing Geist typography, blue primary action, quiet borders, tabular IDR amounts, and stacked mobile controls.

### Expense calculator

Assumption: users want to see how planned cash flow affects cash, gross worth, and net worth on desktop and mobile. Keep the existing calculator form and show current cash, known gross worth, and net worth together. Lead the results with projected cash, known gross worth, and net worth, followed by current values and scheduled cash flow; include both wealth measures in the monthly table. Known gross worth is recorded IDR cash plus the purchase cost of stocks still held (including buy fees), valued gold, valued foreign currency, and receivables. Sold shares no longer contribute to that purchase cost. Net worth uses stock market value in place of stock purchase cost and subtracts outstanding debts. Only IDR cash changes in the projection; other asset values and obligations remain fixed. Cash allocated to goals and funds is already included. Missing stock, gold or FX prices make net worth a known subtotal. Known gross worth excludes unpriced gold and FX while retaining stock purchase costs. Use existing Geist typography, quiet borders, blue emphasis, tabular amounts that wrap, and stacked mobile summaries. Calculations never change financial records.

### Financial health

Assumption: the user wants to review recorded monthly finances and identify the next practical action on desktop or mobile. Place Financial health in analysis navigation and link it from the dashboard. Lead with the selected month, a clearly labelled heuristic score, and the data needed to complete it; follow with ratios, their formulas, and transaction behaviour. Use Geist, existing blue tokens, quiet bordered surfaces, tabular amounts, and stacked mobile controls. Show unavailable ratios explicitly rather than treating missing data as zero. Current months are provisional; balance-sheet values use the selected period's closing date (today for the current month), with price dates visible. Essential monthly expenses and total monthly debt payments are user-supplied analysis inputs, kept only while the page is open. Inputs never change financial records. AI insights run automatically through the shared page insight panel from the server-calculated report, use plain text, and follow valid inputs, language, and record changes. Show generating, retryable failure, and incomplete-data states near the action.

### Contextual AI insights

Assumption: users want a short explanation of the financial view they have just opened, without interrupting record keeping. Each financial page shows one quiet, full-width insight panel below its heading or summary. Use existing Geist type, Surface, Hairline, Brand links, and stacked mobile controls. Keep the header compact, with a small assistant icon, a short explanation of the scope, and a secondary Reanalyse action. Waiting and generating states use one visible status line with an icon; never imply a known completion percentage. Results lead with the paragraph, followed by a quiet divided footer grouping the analysis time, record-review hint, and next actions. Use 16px padding on mobile and 20px on wider screens, with the insight paragraph spanning the full content width inside that padding and no fixed height. Generate automatically after the page data is ready; follow its period, filters, and valid analysis inputs. Show one paragraph of three or four short sentences, at most 80 words, focused on the main finding, one or two supporting figures, and one practical next action. Describe missing data in everyday language; never display raw field names, status codes, or null values in explanations. Keep the main page usable while insights are waiting or generating. Failures offer a retry. Discard results from an earlier filter, language, user, or data revision. The AI assistant remains a conversation view. Insights explain server-calculated aggregates and never change financial records.

## Implementation rule

`src/app/globals.css` owns the semantic colour tokens. Components should use those tokens and existing shared primitives rather than scattered colour values. When a lasting visual decision changes, update this document before changing the implementation.
