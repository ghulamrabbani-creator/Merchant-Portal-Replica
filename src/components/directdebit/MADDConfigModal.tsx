"use client";

// Direct Debit configuration screen in MA (Go-live scope, 03-Dec-2026) — Go-live Checklist GL-01,
// stories DD-CFG-APM v1.2 (APM Hub team) and DD-CFG-2 v1.2 (DD Backend).
//
// The screen sits in MA next to the APM Hub configuration and is built by the APM Hub team. The
// configuration itself is stored in the DD Backend: the screen reads it with
// GET /direct-debit/v1/configuration?mid= and saves it with POST /direct-debit/v1/configuration
// (field names proposed; agreed between the APM Hub team and the DD Backend team).
//
// Not on this screen: the 5-digit reference code, minimum first-collection lead time and contract
// review expiry — the DD Backend sets them (see "DD BE Config" in the prototype bar).
// In the prototype, a save updates DDConfigContext (persisted per browser), like the PGW Config
// screen it replaces in Go-live scope. Same Geidea look as that screen.

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useDDConfig, DDMerchantConfig } from "@/lib/dd-config-context";
import { DD_STORES } from "@/lib/mock-data";
import { GX_CSS, Toggle } from "@/components/directdebit/PGWConfigModal";
import GLTag from "@/components/directdebit/GLTag";

// The MID whose configuration the screen edits (the prototype has one configuration for all stores).
const MID = DD_STORES[0];
const STORE_GUID = "cd927193-5d41-4da8-3d6d-08dc72865a94";

type Draft = {
  featureEnabled: boolean;
  oicId: string;
  mcc: string;
  maxContractAmount: string;
  suppressMerchantNotification: boolean;
  enableBulkUpload: boolean;
  rolloverEnabled: boolean;
};

function toDraft(c: DDMerchantConfig, raw: { enableBulkUpload: boolean }): Draft {
  return {
    featureEnabled: c.featureEnabled,
    oicId: c.oicId,
    mcc: c.maMcc,
    maxContractAmount: c.maxContractAmount.toLocaleString("en-US"),
    suppressMerchantNotification: c.suppressMerchantNotification,
    enableBulkUpload: raw.enableBulkUpload,
    rolloverEnabled: c.rolloverEnabled,
  };
}
const num = (s: string) => Number(s.replace(/,/g, "").trim());

export default function MADDConfigModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open || typeof document === "undefined") return null;
  return <Screen onClose={onClose} />;
}

function ReadOnly({ label, value, testId, note }: { label: string; value: string; testId?: string; note?: string }) {
  return (
    <div className="fhalf">
      <div className="fld"><div className="in">
        <label>{label}</label>
        <div className="ro" data-testid={testId}>{value || "—"}</div>
      </div></div>
      {note && <div className="frow"><span>{note}</span></div>}
    </div>
  );
}

function LaterToggle({ label, on, onClick, testId }: { label: string; on: boolean; onClick: () => void; testId: string }) {
  return (
    <div className="trow plain">
      <span>
        <span className="tlabel">{label}</span>
        <span className="d">Not used yet. Saved for a later phase.</span>
      </span>
      <Toggle on={on} onClick={onClick} label={label} testId={testId} />
    </div>
  );
}

function Screen({ onClose }: { onClose: () => void }) {
  const { config, setConfig } = useDDConfig();
  // config.enableBulkUpload is forced off in Go-live; read the stored toggle for this screen.
  const [rawBulk] = useState(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem("mpr:dd-merchant-config:v1") ?? "{}");
      return { enableBulkUpload: !!raw.enableBulkUpload };
    } catch {
      return { enableBulkUpload: false };
    }
  });
  const saved = useMemo(() => toDraft(config, rawBulk), [config, rawBulk]);
  const [draft, setDraft] = useState<Draft>(saved);
  const [base, setBase] = useState<Draft>(saved);
  const [tried, setTried] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const errors = useMemo(() => {
    const e: Partial<Record<"oicId" | "mcc" | "maxContractAmount", string>> = {};
    if (!/^\d{6,10}$/.test(draft.oicId.trim())) e.oicId = "Enter a valid OIC.";
    if (!/^\d{4}$/.test(draft.mcc.trim())) e.mcc = "Enter a 4-digit MCC.";
    const n = num(draft.maxContractAmount);
    if (draft.maxContractAmount.trim() === "" || Number.isNaN(n) || n < 1 || n > 100_000_000 || Math.round(n * 100) !== n * 100)
      e.maxContractAmount = "Enter an amount between 1 and 100,000,000.";
    return e;
  }, [draft]);
  const hasErr = draft.featureEnabled && Object.keys(errors).length > 0;
  const dirty = (Object.keys(draft) as (keyof Draft)[]).some((k) => draft[k] !== base[k]);
  const showErr = (k: keyof typeof errors) => (draft.featureEnabled && (tried || draft[k] !== base[k]) ? errors[k] : undefined);

  function set<K extends keyof Draft>(k: K, v: Draft[K]) { setDraft((d) => ({ ...d, [k]: v })); setNotice(""); }

  const body = {
    mid: MID.id,
    storeId: STORE_GUID,
    isEnabled: draft.featureEnabled,
    oicId: draft.oicId.trim(),
    mcc: draft.mcc.trim(),
    merchantLegalName: config.maLegalName,
    merchantTradingName: config.maTradingName,
    isCreditCardDisabled: true,
    maxContractAmount: num(draft.maxContractAmount),
    isMerchantNotificationSuppressed: draft.suppressMerchantNotification,
    isBulkUploadEnabled: draft.enableBulkUpload,
    isRolloverEnabled: draft.rolloverEnabled,
    updatedBy: "ops.user@geidea.net",
  };

  function save() {
    setTried(true);
    if (hasErr) return;
    const patch: Partial<DDMerchantConfig> = {
      featureEnabled: draft.featureEnabled,
      suppressMerchantNotification: draft.suppressMerchantNotification,
      enableBulkUpload: draft.enableBulkUpload,
      rolloverEnabled: draft.rolloverEnabled,
      disableCreditCard: true,
    };
    if (!errors.oicId) patch.oicId = draft.oicId.trim();
    if (!errors.mcc) patch.maMcc = draft.mcc.trim();
    if (!errors.maxContractAmount) patch.maxContractAmount = num(draft.maxContractAmount);
    setConfig(patch);
    const next = { ...draft, maxContractAmount: errors.maxContractAmount ? draft.maxContractAmount : num(draft.maxContractAmount).toLocaleString("en-US") };
    setDraft(next);
    setBase(next);
    setTried(false);
    setNotice("Direct Debit configuration saved.");
  }

  return createPortal(
    <div className="gx" role="dialog" aria-modal="true" aria-labelledby="ma-dd-title" data-testid="ma-dd-config-screen"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{GX_CSS}</style>
      <div className="mdl">
        <div className="mhead">
          <div>
            <div className="d" style={{ marginBottom: 2 }}>MA · Merchant {config.maLegalName} · MID {MID.id} · APM configuration</div>
            <h2 id="ma-dd-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>Direct Debit <GLTag id="GL-01" /></h2>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="Close without saving" title="Close" data-testid="ma-dd-close" autoFocus>×</button>
        </div>
        <div className="card">
          <div className="body">
            <div className="trow">
              <div>
                <div className="h" style={{ marginTop: 6 }}>Direct Debit</div>
                <div className="d">Lets this merchant collect recurring bank-account payments with Direct Debit. Can be switched on only for a MID with the Direct Debit product in MA.</div>
              </div>
              <div className="tstate" style={{ marginTop: 14 }}>
                <span>{draft.featureEnabled ? "ENABLED" : "Disabled"}</span>
                <Toggle on={draft.featureEnabled} onClick={() => set("featureEnabled", !draft.featureEnabled)} label="Direct Debit" testId="ma-enable" />
              </div>
            </div>

            {draft.featureEnabled && (
              <div className="nest">
                <div className="fhalf">
                  <div className={`fld${showErr("oicId") ? " bad" : ""}`}><div className="in">
                    <label>OIC</label>
                    <input value={draft.oicId} onChange={(e) => set("oicId", e.target.value)} inputMode="numeric" aria-label="OIC" data-testid="ma-oic" />
                  </div></div>
                  {showErr("oicId") && <div className="ferr" role="alert">{showErr("oicId")}</div>}
                  <div className="frow"><span>The DDS organisation ID the merchant&apos;s contracts are made under. Keep the Geidea OIC unless Product says otherwise.</span></div>
                </div>

                <hr className="div" />
                <div className="h">Merchant data from MA</div>
                <div className="d">Read from MA when Direct Debit is switched on and on every save, then sent with the save.</div>
                <ReadOnly label="Merchant ID" value={MID.id} testId="ma-mid" />
                <ReadOnly label="Store ID" value={STORE_GUID} testId="ma-store" />
                {config.maMcc ? (
                  <ReadOnly label="MCC" value={draft.mcc} testId="ma-mcc" />
                ) : (
                  <div className="fhalf">
                    <div className={`fld${showErr("mcc") ? " bad" : ""}`}><div className="in">
                      <label>MCC (MA has none — type it)</label>
                      <input value={draft.mcc} onChange={(e) => set("mcc", e.target.value)} inputMode="numeric" aria-label="MCC" data-testid="ma-mcc-input" />
                    </div></div>
                    {showErr("mcc") && <div className="ferr" role="alert">{showErr("mcc")}</div>}
                  </div>
                )}
                <ReadOnly label="Merchant legal name" value={config.maLegalName} testId="ma-legal" note="Shown to the merchant's customers and sent to DDS." />
                <ReadOnly label="Merchant trading name" value={config.maTradingName} testId="ma-trading" note="Stored for later use." />

                <hr className="div" />
                <div className="h">Contracts</div>
                <div className="trow plain">
                  <span>
                    <span className="tlabel">Disable credit card <GLTag id="GL-03" /></span>
                    <span className="d">Merchants can use bank accounts only. Always on for go-live.</span>
                  </span>
                  <span style={{ opacity: 0.55 }} title="Always on for go-live"><Toggle on onClick={() => undefined} label="Disable credit card" testId="ma-disable-cc" /></span>
                </div>
                <div className="fhalf">
                  <div className={`fld${showErr("maxContractAmount") ? " bad" : ""}`}>
                    <span className="unit">AED</span>
                    <div className="in">
                      <label>Maximum contract amount</label>
                      <input value={draft.maxContractAmount} onChange={(e) => set("maxContractAmount", e.target.value)} inputMode="decimal" aria-label="Maximum contract amount" data-testid="ma-max-amount" />
                    </div>
                  </div>
                  {showErr("maxContractAmount") && <div className="ferr" role="alert">{showErr("maxContractAmount")}</div>}
                  <div className="frow"><span>Highest amount one contract can collect. Set by Risk. Default 100,000,000.</span></div>
                </div>

                <hr className="div" />
                <div className="h">Later phase</div>
                <LaterToggle label="Suppress merchant notification" on={draft.suppressMerchantNotification} onClick={() => set("suppressMerchantNotification", !draft.suppressMerchantNotification)} testId="ma-suppress" />
                <LaterToggle label="Bulk upload" on={draft.enableBulkUpload} onClick={() => set("enableBulkUpload", !draft.enableBulkUpload)} testId="ma-bulk" />
                <LaterToggle label="Rollover" on={draft.rolloverEnabled} onClick={() => set("rolloverEnabled", !draft.rolloverEnabled)} testId="ma-rollover" />

                <div className="banner info">
                  Not on this screen: the 5-digit reference code, minimum first-collection lead time and contract review expiry. The DD Backend sets these (GL-02).
                </div>
              </div>
            )}

            <details style={{ marginTop: 14 }} data-testid="ma-request">
              <summary className="d" style={{ cursor: "pointer" }}>Request sent on Save: POST /direct-debit/v1/configuration (field names proposed)</summary>
              <pre className="mono" style={{ fontSize: 11, background: "#f6f7f9", borderRadius: 8, padding: 10, overflow: "auto" }}>{JSON.stringify(body, null, 2)}</pre>
            </details>

            {notice && <div className="banner ok" role="status">{notice}</div>}
            {tried && hasErr && <div className="banner err" role="alert">Changes not saved. Fix the highlighted fields.</div>}
            <div className="acts">
              <button type="button" className="btn sec" onClick={() => { setDraft(base); setTried(false); setNotice(""); }} disabled={!dirty} data-testid="ma-discard">Discard changes</button>
              <button type="button" className="btn pri" onClick={save} disabled={!dirty} data-testid="ma-save">Save</button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
