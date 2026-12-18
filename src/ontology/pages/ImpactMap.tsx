import { useMemo, useState } from "react";
import { useNetwork, useScenario, KIND_LABEL } from "../hooks/useScenario";
import { money } from "../lib/severity";
import { AskCortex } from "../components/AskCortex";
import { BuiltOn } from "../components/SourceBadge";
import { EntityMap, hitColor, hitScore } from "../components/EntityMap";

/** Where the shock lands: the plants on the map, and which suppliers and material groups put each one at risk. */
export default function ImpactMap() {
  const { net } = useNetwork();
  const { disruption, result, plan } = useScenario();
  const [sel, setSel] = useState<string | null>(null);
  const impacts = useMemo(() => new Map(result?.entities.map((e) => [e.node_id, e]) ?? []), [result]);

  if (!net) return <div className="text-sm text-slate-500">Loading plants…</div>;
  if (!result) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Run a scenario in Scenario Studio first.</div>;
  const focus = sel ? impacts.get(sel) : null;
  const ent = sel ? net.entities.find((e) => e.node_id === sel) : null;
  const s = result.shock;
  const sev = s.kind === "late" ? `${s.severity} days late` : `${Math.round(s.severity * 100)}%`;
  const linesAt = (plant: string) => result.lines.filter((l) => l.plant === plant);
  const touching = (plant: string) => (plan?.actions ?? []).filter((a) => a.plant === plant).length;

  return (
    <div className="space-y-4">
      <BuiltOn walks="Procure to Pay Scenario disrupts Supplier (or reprices Material Group); Supply Line is supplied by Supplier and supplies Plant, so the plants on those lines are the next hop; Contract shows which lines have a contracted alternate." />
      <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
        <div className="space-y-2">
          <EntityMap entities={net.entities} links={[]} impacts={impacts} selected={sel} onSelect={setSel} height={440} />
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
            {[["#dc2626", "most at risk"], ["#f97316", "hit"], ["#facc15", "touched"], ["#29B5E8", "not hit"]].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{l}</span>
            ))}
            <span>colour = cash at risk against half the plant's monthly spend · click a plant</span>
          </div>
          {ent && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 text-xs shadow-md">
              <div className="mb-2 text-sm font-semibold text-slate-800">{ent.node_name} <span className="text-slate-500">(plant {ent.node_id}, {ent.company_name})</span></div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-3">
                <div>Spend a month <b>{money(ent.monthly_spend_usd)}</b></div><div>Open POs <b>{money(ent.open_commitment_usd)}</b></div><div>Unpaid <b>{money(ent.unpaid_usd)}</b></div>
                <div>Suppliers <b>{ent.suppliers}</b></div><div>Supply lines <b>{ent.supply_lines}</b></div><div>OTIF <b>{(ent.otif_rate * 100).toFixed(0)}%</b></div>
              </div>
              {focus && <div className="mt-2 rounded bg-slate-50 p-2" style={{ borderLeft: `4px solid ${hitColor(hitScore(focus))}` }}>
                {money(focus.cashAtRiskUsd)} at risk on {focus.linesHit} lines from {focus.suppliersHit} suppliers; {linesAt(ent.node_id).filter((l) => l.hasAlternate).length} of them have a contracted alternate.
                {" "}{touching(ent.node_id)} governed reroutes in the plan land here.
              </div>}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-800">How it spreads</h3>
          <Step n={1} tone="#1e293b" title={KIND_LABEL[s.kind]} text={`${s.label ?? `${s.targets.length} targets`}: ${sev} over ${s.durationDays} days.`} />
          {result.entities.map((e, i) => {
            const top = linesAt(e.node_id).slice(0, 2).map((l) => `${l.supplier_name} (${l.material_group_text})`).join("; ");
            return <Step key={e.node_id} n={i + 2} tone={hitColor(hitScore(e))} title={`${e.node_id} ${e.node_name}`}
              text={`${money(e.cashAtRiskUsd)} at risk on ${e.linesHit} line${e.linesHit === 1 ? "" : "s"}${top ? `, mostly ${top}` : ""}.`} />;
          })}
          {s.kind === "supplier" && result.totals.apAtRiskUsd > 0 && (
            <Step n={result.entities.length + 2} tone="#0369a1" title="Accounts payable"
              text={`${money(result.totals.apAtRiskUsd)} of open invoices for goods that may not come; a payment block holds them.`} />
          )}
          {disruption && <AskCortex topic="ripple" args={{ disruption }} label="Ask Cortex how it spreads"
            suggestions={["Which plant goes short first, and on what?", "Which supply lines have no alternate under contract?"]} />}
        </div>
      </div>
    </div>
  );
}

function Step({ n, tone, title, text }: { n: number; tone: string; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: tone }}>{n}</div>
      <div><div className="text-xs font-semibold text-slate-800">{title}</div><div className="text-xs text-slate-600">{text}</div></div>
    </div>
  );
}
