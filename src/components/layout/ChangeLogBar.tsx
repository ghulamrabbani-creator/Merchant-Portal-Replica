"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { LAST_UPDATED, CHANGELOG } from "@/lib/changelog";
import PGWConfigModal from "@/components/directdebit/PGWConfigModal";
import DDBEConfigModal from "@/components/directdebit/DDBEConfigModal";
import MADDConfigModal from "@/components/directdebit/MADDConfigModal";
import ResetTestDataModal from "@/components/directdebit/ResetTestDataModal";
import { useDDConfig } from "@/lib/dd-config-context";

// Dev-reference banner (added Sep 2026, Rabbani) — spans the full width above the portal's own
// chrome (sidebar + Topbar) so it reads as meta-information about this build, not part of the
// merchant-facing product it replicates. Black background / red text is deliberate: it should
// stand out from the portal's own visual language, not blend into it.
export default function ChangeLogBar() {
  const [open, setOpen] = useState(false);
  const [pgwConfigOpen, setPgwConfigOpen] = useState(false);
  const [beConfigOpen, setBeConfigOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { devHints, setDevHints, goLive, setScope } = useDDConfig();

  return (
    <>
      <div className="flex h-9 w-full shrink-0 items-center justify-center gap-2.5 bg-black px-4 text-[12.5px] font-medium text-red-400">
        {/* Prototype scope (03-Dec-2026): Go-live shows only the go-live scope (Go-live Checklist
            GL-01..GL-10, items labelled GL-xx); Full product shows every feature built here. */}
        <span className="flex items-center overflow-hidden rounded border border-red-400/50" data-testid="scope-switch">
          <button
            onClick={() => setScope("golive")}
            className={`px-2 py-px ${goLive ? "bg-sky-500 font-bold text-white" : "text-red-300 hover:text-red-200"}`}
            title="Show only what goes live (Go-live Checklist GL-01 to GL-10)"
            data-testid="scope-golive"
          >
            Go-live
          </button>
          <button
            onClick={() => setScope("full")}
            className={`px-2 py-px ${!goLive ? "bg-red-500 font-bold text-white" : "text-red-300 hover:text-red-200"}`}
            title="Show every feature built in this prototype, including those not in the go-live scope"
            data-testid="scope-full"
          >
            Full product
          </button>
        </span>
        <span className="text-red-400/40">|</span>
        <span>Last update date: {LAST_UPDATED}</span>
        <span className="text-red-400/40">|</span>
        <button
          onClick={() => setOpen(true)}
          className="underline underline-offset-2 hover:text-red-300"
        >
          Change Log
        </button>
        <span className="text-red-400/40">|</span>
        <button
          onClick={() => setPgwConfigOpen(true)}
          className="underline underline-offset-2 hover:text-red-300"
        >
          {goLive ? "DD Config in MA" : "PGW Config in MA"}
        </button>
        <span className="text-red-400/40">|</span>
        <button
          onClick={() => setBeConfigOpen(true)}
          className="underline underline-offset-2 hover:text-red-300"
        >
          DD BE Config
        </button>
        <span className="text-red-400/40">|</span>
        <button
          onClick={() => setResetOpen(true)}
          className="underline underline-offset-2 hover:text-red-300"
          title="Clear contracts created in this browser and put the demo contracts back to their starting state"
          data-testid="reset-test-data"
        >
          Reset test data
        </button>
        <span className="text-red-400/40">|</span>
        {/* Dev hints (added 25-Sep-2026): shows the ⓘ parameter-mapping icons on the Direct Debit
            screens. Off by default; persisted per browser like the DD config. */}
        <button
          onClick={() => setDevHints(!devHints)}
          className="flex items-center gap-1.5 hover:text-red-300"
          title="Show which Backend / DDS parameter each Direct Debit field maps to"
          data-testid="dev-hints-toggle"
        >
          <span className="underline underline-offset-2">Dev hints</span>
          <span
            className={`rounded px-1.5 py-px text-[10.5px] font-bold ${
              devHints ? "bg-fuchsia-600 text-white" : "bg-red-400/20 text-red-300"
            }`}
          >
            {devHints ? "ON" : "OFF"}
          </span>
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} widthClass="max-w-xl">
        <div className="p-8">
          <h2 className="mb-1 text-xl font-bold text-text-primary">Change Log</h2>
          <p className="mb-6 text-[13px] text-text-muted">
            Material changes made to this reference build — most recent first. Keep this in mind
            when picking up development against it.
          </p>
          <div className="flex flex-col gap-4">
            {CHANGELOG.map((entry, i) => (
              <div key={i} className="border-l-2 border-red-300 pl-4">
                <div className="text-[12.5px] font-semibold text-text-primary">{entry.date}</div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-text-secondary">
                  {entry.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Mounted only while open (added 10-Sep-2026, alongside config persistence) — each modal
          seeds local draft state (amountDraft / draft) from context on mount via useState's
          one-time initializer. With PGWConfigModal/DDBEConfigModal always mounted, that
          initializer ran once at page load, before the localStorage-persisted config resolved
          (useSyncExternalStore's post-hydration correction), so the draft got permanently stuck
          on the un-hydrated default. Mounting on open instead means the initializer runs at
          click time, well after hydration has settled, so it always seeds from the real
          current — and correctly persisted — config. */}
      {pgwConfigOpen && !goLive && (
        <PGWConfigModal open={pgwConfigOpen} onClose={() => setPgwConfigOpen(false)} />
      )}
      {pgwConfigOpen && goLive && <MADDConfigModal open={pgwConfigOpen} onClose={() => setPgwConfigOpen(false)} />}
      {beConfigOpen && <DDBEConfigModal open={beConfigOpen} onClose={() => setBeConfigOpen(false)} />}
      {resetOpen && <ResetTestDataModal open={resetOpen} onClose={() => setResetOpen(false)} />}
    </>
  );
}
