import { useCallback, useEffect, useState } from "react";
import { api, type FinNetwork, type FinPlan, type FinResult, type Preset, type Shock } from "../lib/api";

/**
 * Shared scenario state for the Studio, Impact Map, Mitigation and Execute pages.
 *
 * Held in a module-level store rather than React context so a scenario survives navigation between the pages
 * (the app shell routes with a switch, not a router).
 */
interface Store {
  disruption: Shock | null;
  result: FinResult | null;
  plan: FinPlan | null;
  error: string | null;
  running: boolean;
}

let store: Store = { disruption: null, result: null, plan: null, error: null, running: false };
const listeners = new Set<() => void>();

function set(patch: Partial<Store>) {
  store = { ...store, ...patch };
  listeners.forEach((l) => l());
}

export const DEFAULT_DISRUPTION: Shock = {
  kind: "supplier", targets: ["186893310"], severity: 1, durationDays: 60,
  label: "Supplier failure: Crescent Pacific Components Inc.",
};

export function useScenario() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const run = useCallback(async (d: Shock) => {
    set({ running: true, error: null, disruption: d });
    try {
      const { result, plan } = await api.scSimulate(d);
      set({ result, plan, running: false });
    } catch (e: any) {
      set({ error: String(e?.message || e), running: false, result: null, plan: null });
    }
  }, []);

  const reset = useCallback(() => set({ disruption: null, result: null, plan: null, error: null }), []);
  return { ...store, run, reset };
}

let netCache: FinNetwork | null = null;
let presetCache: Preset[] | null = null;

/** The entities, their links and inputs, and the presets. Fetched once and cached module-wide. */
export function useNetwork() {
  const [net, setNet] = useState<FinNetwork | null>(netCache);
  const [presets, setPresets] = useState<Preset[] | null>(presetCache);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let dead = false;
    if (!netCache) {
      api.scNetwork().then((n) => { netCache = n; if (!dead) setNet(n); }).catch((e) => { if (!dead) setError(String(e.message || e)); });
    }
    if (!presetCache) {
      api.scPresets().then((p) => { presetCache = p; if (!dead) setPresets(p); }).catch(() => { /* presets are a convenience */ });
    }
    return () => { dead = true; };
  }, []);
  return { net, presets, error };
}

export const KIND_LABEL: Record<string, string> = {
  supplier: "Supplier failure",
  price: "Price shock",
  late: "Late deliveries",
};

export const KIND_HINT: Record<string, string> = {
  supplier: "The chosen suppliers lose part of their output: once a category's buffer runs out, the plants they supply go short, and unpaid invoices cover goods that may not come.",
  price: "The chosen categories get dearer: the increase hits monthly spend and open commitments; on-contract lines pass only part of it through.",
  late: "The chosen suppliers deliver later: every day beyond the category's buffer leaves the plant short.",
};

/** What the severity slider means for each kind. */
export const SEVERITY_LABEL: Record<string, string> = { supplier: "Supply lost", price: "Price increase", late: "Days late" };
export const DURATION_LABEL: Record<string, string> = { supplier: "Outage (days)", price: "Horizon (days)", late: "Period (days)" };
