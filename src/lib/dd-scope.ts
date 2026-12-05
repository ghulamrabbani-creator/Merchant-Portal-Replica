// Go-live scope helpers (03-Dec-2026). Which demo contracts show features that are not in the
// go-live scope (Go-live Checklist GL-01..GL-10): Credit Card (MVP is bank account only, GL-03),
// pause/resume (removed from go-live, GL-07) and TBFC (Phase 2). In Go-live scope these demo
// contracts are left out of the list; Full product scope shows them.
import { DirectDebitContract } from "@/lib/types";

export function outOfGoLiveReason(c: DirectDebitContract): string | null {
  if (c.instrumentType === "Credit Card") return "Credit Card";
  if (c.status === "Awaiting Customer Details" || c.instrumentProvidedBy === "customer") return "TBFC";
  if (c.subscriptionStatus === "Paused" || c.occurrences.some((o) => o.skipReason === "paused")) return "Pause";
  if (c.cancellation?.pausedByCancellation) return "Pause";
  return null;
}
