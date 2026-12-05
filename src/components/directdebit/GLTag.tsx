"use client";

// Go-live label (03-Dec-2026; renumbered to GL-01..GL-10 on 05-Dec-2026, links to the item): a small chip naming the Go-live Checklist item (GL-xx) a screen
// element implements. Shown only in Go-live scope, so the team can trace each change to its
// item on the Feature Lab checklist. Hidden in Full product scope.
import clsx from "clsx";
import { useDDConfig } from "@/lib/dd-config-context";

export const GOLIVE_CHECKLIST_URL = "https://pgw-feature-lab.vercel.app/direct-debit/go-live.html";

export default function GLTag({ id, className }: { id: string | string[]; className?: string }) {
  const { goLive } = useDDConfig();
  if (!goLive) return null;
  const ids = Array.isArray(id) ? id : [id];
  return (
    <a
      href={`${GOLIVE_CHECKLIST_URL}#${ids[0]}`}
      target="_blank"
      rel="noopener noreferrer"
      title={`Go-live Checklist ${ids.join(", ")}`}
      className={clsx(
        "inline-flex shrink-0 items-center rounded border border-sky-300 bg-sky-50 px-1 py-px align-middle font-mono text-[10px] font-semibold leading-tight text-sky-700 no-underline hover:bg-sky-100",
        className
      )}
      data-testid="gl-tag"
    >
      {ids.join(" · ")}
    </a>
  );
}
