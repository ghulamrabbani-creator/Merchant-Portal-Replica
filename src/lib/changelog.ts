// Build/changelog banner data (added Sep 2026, Rabbani) — shown in the black bar at the very
// top of the portal so anyone referencing this replica during development knows when the last
// material change went in and what it was. There's no backend/build pipeline here to read a real
// deploy timestamp from, so BOTH of these are maintained BY HAND:
//
//   1. Bump LAST_UPDATED to today's date whenever you push a change.
//   2. Prepend a new entry to CHANGELOG (most recent first) describing what changed and why —
//      written for a developer picking this repo back up, not as a commit message.
//
// Keep entries short (1-3 sentences). This is a dev-reference tool, not customer-facing, so
// there's no need to soften or generalize the language.

export interface ChangelogEntry {
  date: string; // "09 Sep 2026" — matches formatDateNice's output style elsewhere in the app
  description: string;
}

export const LAST_UPDATED = "05 Dec 2026";

// Full history below covers Direct Debit specifically, back to its first release on the portal
// (01 Sep 2026) — compiled 09 Sep 2026 from the repo's commit history across every session so far.
// Only shipped, user-visible features/changes are listed here; internal notes, refactors with no
// behavior change, and lint/build fixes are deliberately left out.
//
// Housekeeping note (10-Sep-2026): the two entries directly below were found reverted to describe
// the pre-correction "merchant still picks the type" behavior — likely lost in a manual tidy-up
// pass on GitHub. Corrected back to match the actual shipped code (customer picks under TBFC,
// confirmed live by Rabbani on 10-Sep-2026) rather than silently left stale.
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "05 Dec 2026",
    description:
      "Go-live checklist reworked into 10 stories (GL-01 to GL-10); every GL tag renumbered and now opens its item on the checklist. Aligned to the stories: (1) DD BE Config: reference code per MID (random, unique, never changed or reused); lead time and review expiry are global settings for all merchants (GL-02). (2) Contract list shows the IBAN in full and Export (CSV) downloads the list with the full IBAN (GL-05). (3) Next collection = earliest collection not Paid, Failed or Cancelled (GL-05). (4) Payout Status reads as APEX returns it: Payout pending until APEX has a payout, then Paid out with payout ID and date (GL-10). (5) Cancellation emails use \"Reference\" (the reference sent to DDS), as in the Product Document (GL-08).",
  },
  {
    date: "03 Dec 2026",
    description:
      "Go-live scope. (1) New switch in this bar: Go-live (default) shows only what goes live per the Go-live Checklist on the Feature Lab (GL-01 to GL-26); Full product shows every feature built here. In Go-live, each changed element carries a GL-xx tag that links to the checklist. (2) Go-live hides pause/resume, bulk upload, payout status, activity history, TBFC and Credit Card; demo contracts that show Credit Card, pause or TBFC are left out of the list (the footer says how many). (3) \"DD Config in MA\" replaces PGW Config in MA (GL-01, story DD-CFG-APM v1.2): enable, OIC (dummy 560000001), Disable credit card (always on), Maximum contract amount, three later-phase toggles (suppress merchant notification, bulk upload, rollover), and read-only MA data (merchant ID, store ID, MCC, legal and trading name); shows the POST /direct-debit/v1/configuration body. Reference code, lead time and review expiry moved to DD BE Config (GL-02). (4) Collections (GL-13 to GL-15): rollover shows under the Failed status (Rolled over / Rollover exhausted); Retry only when allowed, with its deadline next to it; retries used shown once; bounce memo on every Rejected or Failed collection; Rolled Over, Retry Deadline and Payout Status columns hidden. (5) Cancel (GL-18): pop-up says payment collection continues until the customer signs; no pause option. Row menu offers Cancel contract for DD Active (GL-10). (6) Failed figures count every failed collection, including rolled over (GL-24). (7) Search: Merchant Ref, Customer Name, Emirates ID (GL-23); status filter without Awaiting Customer Details (GL-09). (8) Later the same day: Payout Status is back in Go-live (GL-27) — read from APEX Transactions Inquiry per contract.",
  },
  {
    date: "26 Nov 2026",
    description:
      "PGW Config in MA redesigned on the real Backoffice Payment Gateway Configuration screen (saved PGW Configuration template): Geidea shell, tab strip with a NEW \"Direct Debit Settings\" tab after Visa installment and before NOTIFICATION, Direct Debit master switch with its settings beneath it, Geidea toggles and grey floating-label fields. Changes now apply on \"Save changes\" (was: instantly); Save is disabled until something changes, \"Discard Changes\" restores the saved values, and an out-of-range value blocks Save with a red field and \"Changes not saved. Fix the highlighted fields.\" Reset to defaults and Close sit in a black prototype strip at the top. Settings and their effects are unchanged.",
  },
  {
    date: "19 Nov 2026",
    description:
      "Direct Debit test data. (1) New \"Reset test data\" in this bar: removes contracts created in this browser, clears saved cancellation requests and reloads Direct Debit, so every demo contract is back to its starting state and dated from today; optional tick box also resets PGW Config in MA, DD BE Config, the prototype role and Dev hints. (2) Twelve demo contracts added so every status and situation has a record: Link Expired, DD Request Expired, Contract Discarded, DDS No Answer (Not Submitted, outcome unknown), Resend Limit Reached (5 of 5 resends used), Contract Completed (DD Expired, Subscription Completed), Retry In Progress (Representment Pending), Skipped Collections (not active in time, missed payment file, minimum gap with automatic rollover), Last Collection Failed (no later collection to roll onto), and cancellation awaiting the customer, with the bank and rejected by the bank. (3) Contract Cancelled now carries its accepted cancellation request. (4) Fixes: Mandate Rejected and Contract Cancelled show Subscription Cancelled (was Active), per the mandate status table (S4 section 3); new subscription value Completed for DD Expired.",
  },
  {
    date: "18 Nov 2026",
    description:
      "Direct Debit contract cancellation aligned to Confluence v2.7 (S8). (1) Customer messages are email only — no SMS — and the Contract Detail panel previews them: cancellation request, accepted, rejected by the bank. (2) The cancellation link no longer expires; the merchant can resend it once per day (was up to 5 resends with an expiry). (3) The customer page and the 'left before signing' message say the direct debit stays active, and payments can still be collected, until they sign. (4) When the bank accepts, Geidea cancels the mandate at once: payments already in a payment file run to the end; Scheduled, Skipped and Error collections become Cancelled and a Rejected collection awaiting retry becomes Failed. (5) The identity check on the cancellation link has its own wording (cancel your Direct Debit, not set one up).",
  },
  {
    date: "26 Oct 2026",
    description:
      "Direct Debit demo refresh. (1) Every scenario contract is now dated relative to today, so no collection is ever past due and still Scheduled (Retries Exhausted, Pending Approval, Rollover Blocked, Paused Skipped, Rollover Recovered, Rollover Exhausted, Pause Skips). (2) Payout per collection: each Paid collection shows its T+1 payout (next working day) — Settled with the payout date, Payout today, or Pending settlement; Rollover Recovered #4 was paid on the last working day to show it. (3) Failed Collections (list KPI, row and detail) no longer count a failure whose amount was rolled onto a later collection — the amount is counted once, where it ended up. (4) Contract list Previous Deduction / Next Due come from the schedule and show the real outcome (Paid, Rejected, Error, Submitted, Retry in progress) instead of 'Failed'. (5) Only this phase's frequencies are offered (Daily, Weekly, Monthly, Quarterly, Half-yearly, Annually — decision 20). (6) TBFC hidden (Phase 2) and its demo contract removed. (7) Customer review page shows the merchant reference, not the internal DD-… reference (decision 10). (8) Small fixes: Error Collection's reason text, retry deadline on the last collection, a hydration warning on DDS Refused Create.",
  },
  {
    date: "19 Oct 2026",
    description:
      "Direct Debit KPI cards: with Dev hints on, each card has an ⓘ listing its display criteria — what is counted (statuses, Paid only, Failed only, Rejected + Error), what is not, and the shared scope rule (all contracts in the selected stores; not search, filters or dates; hidden while searching). MP Backlog US-03 / US-03.1.",
  },
  {
    date: "18 Oct 2026",
    description:
      "Add Contract: an amber hint under Emirates ID when the selected store already has an unsigned contract (Awaiting Customer Details, Not Submitted, DD Pending or Link Expired) for the same Emirates ID — lists its merchant reference and status. A warning only; creation is not blocked (MP Backlog US-07, DDS go-live checklist).",
  },
  {
    date: "15 Oct 2026",
    description:
      "Direct Debit contract cancellation (in the MVP — Confluence S8; MP Backlog US-21, US-40, US-41): \"Cancel contract\" on DD Active contracts, shown only to roles with the new Cancel Contract permission. The dialog takes a DDS reason code (comments for Other), notes that collections continue until the customer accepts the cancellation and that pausing stops them, and offers \"Also pause collections now\". New status Cancellation Pending (awaiting customer signature / with the bank) with resend link, cancellation forms and a customer signing page at /contracts/cancel/{id}. Once signed, Pause/Resume, Amend and Retry are disabled; prototype buttons simulate the bank accepting (DD Cancelled) or rejecting (back to DD Active).",
  },
  {
    date: "15 Oct 2026",
    description:
      "Direct Debit aligned to DDS's answers of 15-Oct-2026 (MP Backlog v2.2, Confluence v2.5). (1) A collection in Error is no longer retried (DDS represents rejected payments only): it shows \"Payment validation error\", has no Retry and no bounce memo, and is re-set with Amend schedule — it becomes Scheduled again with a new payment reference (next unused number, e.g. …-000013); the earlier attempt stays in its history. Try it on \"Error Collection\". (2) DD Denied removed (banks don't support DENY); Declined = Rejected + Error. (3) Geidea reference code: a 5-digit code (48213 in the prototype) sits in front of every merchant reference; the merchant types up to 20 characters; shown read-only in PGW Config. (4) Collection rows show their payment reference once sent. (5) Customer signing outcomes follow DDS's UAE PASS Signature API v1.4 (finished / failed with the exact IBAN message / canceled / ddsError).",
  },
  {
    date: "14 Oct 2026",
    description:
      "Direct Debit aligned to MP Backlog v2 and Confluence v2.5. (1) Role (prototype) switcher in the top bar replaces the per-merchant action toggles — Business admin, Operator, Viewer, Bulk maker, Bulk checker; each button follows the role's permissions. PGW Config drops the OIC choice (Geidea OIC only), the notification-suppression switch and the action toggles. (2) Statuses: one DD-tagged list (DD Pending, DD Active, DD Rejected, DD Error…) plus Not Submitted, Pending System Submission, Link Expired and Discarded; Suspended and Completed removed. (3) Contract List: KPIs computed from the contracts in view (Total Collections = Paid only, Failed = Failed only, Declined = Rejected + Denied + Error) and hidden while searching; working search, filters (all DDS frequencies) and store selector (Store column when more than one store); row menu with View, Resend and Discard. (4) Contract Detail: Cancel mandate removed; Discard, Edit notes, Resend that extends the link, signed/unsigned contract download, contract description, store, Not Submitted banner and activity history added; Pause asks for an optional reason. (5) Collections: Error is retryable (checked against the DDS minimum gap), Failed is final; bounce memo download. (6) Create: field rules (reference 3–26 and unique, Emirates ID, mobile, name up to 7 words, IBAN, card Luhn), store picker, and a prototype DDS answer (Accepted / Refused / No answer → Not Submitted). (7) Customer page: signing lands on Pending System Submission, UAE PASS signing-password tip, four signing outcomes with Try again, signed-contract download. (8) Later the same day (Backlog v2.1 / Confluence v2.6): KPI cards always cover every contract in the selected stores (filters and search don't change them); the IBAN is shown in full everywhere, cards stay masked; Contract Detail is titled by the merchant reference (it is the DDS reference) and shows the Central Bank reference once DD Active.",
  },
  {
    date: "25 Sep 2026",
    description:
      "Direct Debit aligned to Backend Stories S1–S7. (1) Dev hints: a new \"Dev hints\" switch in this bar (off by default) shows an ⓘ next to every DD field, column and action — hover to see the BE API field, Order Model field and DDS field it's sent to or read from, with the live value. (2) PGW Config in MA adds Suppress Geidea customer notifications, first-collection lead time (4 working days), contract review expiry (7 days) and the 8 per-action toggles; Maximum Contract Amount and lead time are now enforced at contract creation. (3) After Create & Send, a new Contract submitted page shows the Portal → DD Backend and DD Backend → DDS (Create DDA) payloads side by side, plus the SMS and email the customer receives (hidden when notifications are suppressed). (4) The customer link now opens /contracts/review/{id} in a new tab: a verification screen (merchant name, description, masked EID/email/mobile, OTP by SMS or email — 123456 in the prototype) before the existing review & sign page. Created contracts are stored in this browser's localStorage so the new tab can find them.",
  },
  {
    date: "25 Sep 2026",
    description:
      "Direct Debit collections: manual rollover (Rollover button, destination picker, Undo) removed — out of MVP scope; only automatic rollover is shown. New statuses Rejected (retryable) vs Failed (final), Representment Pending while a retry is with DDS, and DDS reason codes. Retry now follows the retry deadline (next due date − DDS minimum gap − 1 working day) and is blocked for terminal reason codes, which close the contract as \"Cancelled — <reason>\". Collection Preview uses the DDS minimum-gap table (by payment frequency ceiling). Contract Detail gets Amend schedule (subscription-level, validated against rules A0–A13) and Resend signing link. New demo contracts: Terminal Refusal, Retry Window Closed, Amend Schedule.",
  },
  {
    date: "10 Sep 2026",
    description:
      "Direct Debit: PGW Config in MA and DD BE Config now persist to this browser's localStorage instead of resetting on refresh — the prior in-memory-only behavior made a couple of the demo scenarios (Disable Credit Card, Bulk Upload) hard to show since any refresh silently reverted them. Each modal now has a \"Reset to defaults\" link to clear the persisted config on demand. Hydration is SSR-safe (defaults render first, then the persisted value loads in a mount effect) so there's no server/client mismatch. Note: DD BE Config's password and encryption key are stored in plaintext in localStorage — acceptable for this dev-reference tool, flagged here for visibility.",
  },
  {
    date: "10 Sep 2026",
    description:
      "Direct Debit: added the \"PGW Config in MA\" and \"DD BE Config\" screens, reachable as buttons in the top ChangeLogBar (functional build of the wireframe iterated with Rabbani). PGW Config in MA covers Enable Direct Debit (Sidebar visibility), OIC choice (Geidea/Merchant — config-only, not wired to any visible behavior yet), Disable Credit Card Instrument, Enable Bulk Contract Upload, and Maximum Contract Amount. Toggling Disable Credit Card now actually removes Credit Card from both the contract-creation instrument picker and the customer's TBFC step; Enable Bulk Contract Upload adds a \"Bulk Upload\" button (coming-soon placeholder) next to \"+ Add Contract\" on the Contract List. All config lives in a new DDConfigContext — in-memory only, same reset-on-reload pattern as the rest of this prototype.",
  },
  {
    date: "09 Sep 2026",
    description:
      "Direct Debit TBFC: corrected — the ENTIRE instrument decision (which type, not just its account/card details) is the customer's to make, not the merchant's. The merchant makes no instrument choice at all when TBFC is checked; the customer gets the same Bank Account / Credit Card selector the merchant used to see, on the Sign page's instrument step.",
  },
  {
    date: "09 Sep 2026",
    description:
      "Direct Debit TBFC: added a second demo contract (Credit Card) so both instrument types are reachable from the Contract List — the only prior TBFC demo record was Bank Account, which made the Sign page's credit-card fields (card holder name, issuing bank, card number) impossible to see without hand-building a new contract. (Removed again the same day — one demo record now covers both, since the customer picks the type live.)",
  },
  {
    date: "09 Sep 2026",
    description:
      "Direct Debit: added the To Be Filled By Customer (TBFC) flow — merchant can defer instrument details to the customer's own review-and-sign step, which now has a dedicated instrument-capture step before Review & Sign. Contract List's first column changed from the DDS mandate reference to Merchant Reference (merchant-facing screen; the DDS reference has nothing to show while a TBFC contract is still pending).",
  },
  {
    date: "09 Sep 2026",
    description:
      "Direct Debit: demo contracts on the Contract List were relabeled from generic dummy names to short scenario descriptions in the first/last name fields (e.g. \"Rollover Exhausted\", \"Paused Skipped\", \"Mandate Rejected\") so each record's purpose is clear at a glance instead of needing to be opened first.",
  },
  {
    date: "04 Sep 2026",
    description:
      "Direct Debit: occurrence schedules now generate the full term at the contract's own frequency (previously hardcoded), with not-yet-due occurrences shown as Scheduled instead of omitted. Added a Resume action mirroring Pause on the Contract Detail screen.",
  },
  {
    date: "04 Sep 2026",
    description:
      "Direct Debit: added the Review & Sign contract-signing flow (multi-step review, then e-sign). Added a rollover destination-picker so a failed occurrence can be redirected to a specific chosen upcoming occurrence rather than always the next one. Contract creation now also captures a free-text contract description, shown in the review step.",
  },
  {
    date: "03 Sep 2026",
    description:
      "Direct Debit: added retry-attempt tracking (capped at a maximum retry count) on the Contract List and Detail screens, and a Skipped occurrence status for occurrences deliberately bypassed — e.g. while a subscription is paused — kept distinct from a Failed one.",
  },
  {
    date: "02 Sep 2026",
    description:
      "Direct Debit: added the Contract Detail screen, bank selection on contract creation (per the DDS Banks Master Table), and success/failure collection summary counts on the Contract List.",
  },
  {
    date: "01 Sep 2026",
    description:
      "Direct Debit: initial release — Contract List added to the portal with the contract/subscription/occurrence data model and demo contract data.",
  },
];
