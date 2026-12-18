import { useEffect, useMemo, useState } from "react";
import { DEFAULT_DISRUPTION, DURATION_LABEL, KIND_HINT, KIND_LABEL, SEVERITY_LABEL, useNetwork, useScenario } from "../hooks/useScenario";
import { money } from "../lib/severity";
import type { Shock, ShockKind } from "../lib/api";
import { AskCortex } from "../components/AskCortex";
import { BuiltOn } from "../components/SourceBadge";
import { MetricCard } from "../components/Cards";
import { EntityMap } from "../components/EntityMap";

const KINDS: ShockKind[] = ["supplier", "price", "late"];
const fmtSev = (k: ShockKind, v: number) => (k === "late" ? `${v} days` : `${Math.round(v * 100)}%`);

/** Build a procure-to-pay shock (a supplier fails, prices jump, deliveries run late), run it, and read what it puts at risk. */
export default function ScenarioStudio() {
  const { net, presets, error: netError } = useNetwork();
  const { disruption, result, plan, running, error, run } = useScenario();
  const [draft, setDraft] = useState<Shock>(disruption ?? DEFAULT_DISRUPTION);
  const [find, setFind] = useState("");

  useEffect(() => {
    if (net && !result && !running && !error) run(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [net]);

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of net?.lines ?? []) m.set(l.category, (m.get(l.category) ?? 0) + l.monthly_spend_usd);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [net]);
  const suppliers = useMemo(() => (net?.suppliers ?? [])
    .filter((s) => !find || s.supplier_name.toLowerCase().includes(find.toLowerCase()) || s.country === find.toUpperCase())
    .slice(0, find ? 40 : 15), [net, find]);
  const toggle = (id: string) => setDraft((d) => {
    const targets = d.targets.includes(id) ? d.targets.filter((t) => t !== id) : [...d.targets, id];
    return { ...d, targets: targets.length ? targets : d.targets, label: undefined };
  });
  const setKind = (k: ShockKind) => setDraft((d) => d.kind === k ? d : {
    kind: k, label: undefined, severity: k === "late" ? 20 : k === "price" ? 0.1 : 1, durationDays: k === "price" ? 90 : k === "late" ? 30 : 60,
    targets: k === "price" ? [categories[0]?.[0] ?? "Components"] : [net!.suppliers[0].golden_supplier_id] });
  const impacts = useMemo(() => new Map(result?.entities.map((e) => [e.node_id, e]) ?? []), [result]);
  const t = result?.totals;
  const isPrice = draft.kind === "price";

  if (netError) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{netError}</div>;

  return (
    <div className="space-y-4">
      <BuiltOn walks="Shocks run on the governed concepts: Supply Line is supplied by Supplier, supplies Plant and carries Material Group; Contract covers Material Group and is held by the alternate; Procure to Pay Scenario disrupts Supplier, reprices Material Group and delays Supply Line. Inputs are the ENT_ONTOLOGY.SCN_* views those concepts bind." />

      {presets && (
        <div className="grid gap-3 md:grid-cols-3">
          {presets.map((p) => (
            <button key={p.id} onClick={() => { const d = { ...p }; setDraft(d); run(d); }}
              className={`rounded-xl border p-3 text-left shadow-sm transition hover:border-sky-400 ${disruption?.label === p.label ? "border-sky-500 bg-sky-50" : "border-gray-200 bg-white"}`}>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">{KIND_LABEL[p.kind]}</div>
              <div className="text-sm font-semibold text-slate-800">{p.label}</div>
              <div className="mt-1 text-xs text-slate-500">{p.blurb}</div>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-md">
          <h3 className="text-sm font-semibold text-slate-800">Build a shock</h3>
          <div className="grid grid-cols-3 gap-2">
            {KINDS.map((k) => (
              <button key={k} onClick={() => net && setKind(k)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${draft.kind === k ? "border-sky-500 bg-sky-50 text-sky-800" : "border-gray-200 text-slate-600 hover:bg-slate-50"}`}>
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">{KIND_HINT[draft.kind]}</p>
          {isPrice ? (
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600">Spend categories</div>
              <div className="space-y-1">
                {categories.map(([c, v]) => (
                  <label key={c} className="flex items-center gap-2 text-xs text-slate-700">
                    <input type="checkbox" checked={draft.targets.includes(c)} onChange={() => toggle(c)} />
                    {c}<span className="ml-auto text-slate-400">{money(v)} a month</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                Suppliers <span className="font-normal text-slate-400">{draft.targets.length} chosen</span>
              </div>
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a supplier, or a country code (CN, DE)"
                className="mb-1 w-full rounded border border-gray-200 px-2 py-1 text-xs" />
              <div className="max-h-56 space-y-1 overflow-y-auto">
                {suppliers.map((s) => (
                  <label key={s.golden_supplier_id} className="flex items-center gap-2 text-xs text-slate-700">
                    <input type="checkbox" checked={draft.targets.includes(s.golden_supplier_id)} onChange={() => toggle(s.golden_supplier_id)} />
                    <span className="truncate">{s.supplier_name}</span>
                    <span className="ml-auto shrink-0 text-slate-400">{s.country} · {money(s.monthly_spend_usd)}/mo · {Math.round((s.otif_rate ?? 0) * 100)}% OTIF</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <label className="block text-xs text-slate-600">{SEVERITY_LABEL[draft.kind]}: <b>{fmtSev(draft.kind, draft.severity)}</b>
            <input type="range" className="w-full" min={draft.kind === "late" ? 1 : 0.05} max={draft.kind === "late" ? 60 : isPrice ? 0.5 : 1}
              step={draft.kind === "late" ? 1 : 0.05} value={draft.severity}
              onChange={(e) => setDraft((d) => ({ ...d, severity: Number(e.target.value), label: undefined }))} />
          </label>
          <label className="block text-xs text-slate-600">{DURATION_LABEL[draft.kind]}: <b>{draft.durationDays}</b>
            <input type="range" className="w-full" min={7} max={isPrice ? 365 : 180} step={7} value={draft.durationDays}
              onChange={(e) => setDraft((d) => ({ ...d, durationDays: Number(e.target.value), label: undefined }))} />
          </label>
          <button onClick={() => run({ ...draft, label: draft.label ?? `${KIND_LABEL[draft.kind]}: ${draft.targets.length} ${isPrice ? "categories" : "suppliers"}, ${fmtSev(draft.kind, draft.severity)}` })}
            disabled={running || !draft.targets.length}
            className="w-full rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50">
            {running ? "Running…" : "Run scenario"}
          </button>
          {error && <div className="text-xs text-red-600">{error}</div>}
        </div>

        <div className="space-y-3">
          {t && plan && (
            <div className="grid gap-3 md:grid-cols-4">
              <MetricCard label="Cash at risk" value={money(t.cashAtRiskUsd)} sub={`${t.linesHit} supply lines · ${t.suppliersHit} suppliers`}
                accent="from-red-50 to-rose-50 border-red-200" />
              <MetricCard label={result!.shock.kind === "price" ? "Cost impact" : "Supply at risk"}
                value={money(result!.shock.kind === "price" ? t.costImpactUsd : t.supplyAtRiskUsd)}
                sub={result!.shock.kind === "price" ? "spend and open commitments" : "beyond the category buffers"} />
              <MetricCard label="Open AP at risk" value={money(t.apAtRiskUsd)} sub={result!.shock.kind === "supplier" ? "paid for goods that may not come" : "not affected"} />
              <MetricCard label="Protected by the plan" value={`${plan.totals.protectedPct}%`} sub={`${money(plan.totals.protectedUsd)} · ${plan.totals.actions} S/4HANA actions`}
                accent="from-emerald-50 to-green-50 border-emerald-200" />
            </div>
          )}
          {net && <EntityMap entities={net.entities} links={[]} impacts={impacts} height={300} />}
          {result && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-md">
              <h3 className="mb-2 text-sm font-semibold text-slate-800">Supply lines hit</h3>
              <table className="w-full text-xs">
                <thead className="text-left text-slate-500"><tr>
                  <th className="py-1">Supplier</th><th>Plant</th><th>Material group</th><th className="text-right">Days uncovered</th>
                  <th className="text-right">Supply at risk</th><th className="text-right">Cost impact</th><th>Alternate</th>
                </tr></thead>
                <tbody>
                  {result.lines.slice(0, 12).map((l) => (
                    <tr key={l.flow_id} className="border-t border-slate-100">
                      <td className="py-1 font-medium text-slate-800">{l.supplier_name}</td><td>{l.plant}</td><td>{l.material_group_text}</td>
                      <td className="text-right">{l.daysUncovered.toFixed(0)}</td><td className="text-right">{money(l.supplyAtRiskUsd)}</td>
                      <td className="text-right">{money(l.costImpactUsd)}</td><td>{l.hasAlternate ? "under contract" : "none"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.lines.length > 12 && <p className="mt-1 text-[11px] text-slate-400">and {result.lines.length - 12} more</p>}
              <ul className="mt-3 list-disc space-y-0.5 pl-4 text-[11px] text-slate-500">{result.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          )}
          {disruption && <AskCortex topic="scenario" args={{ disruption }} label="Ask Cortex about this scenario"
            suggestions={["Which plants go short first, and what protects them fastest?", "Which lines have no contracted alternate?"]} />}
        </div>
      </div>
    </div>
  );
}
