import { LayoutDashboard, ClipboardList, FileSignature, Truck, FileText, AlertTriangle, Landmark, Banknote, ShieldAlert, Database, GitBranch, Sparkles, Boxes, Columns3, BookOpen,
  Share2, CloudLightning, Waves, Route, Send, Radar, FileSearch, MessageSquareText, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PageId = 'ask-cortex' | 'overview' | 'requisitions' | 'purchase-orders' | 'supplier-delivery' | 'invoices' | 'exceptions' | 'payables'
  | 'payments' | 'suppliers' | 'data-sources' | 'field-mapping' | 'sap-metadata' | 'lineage' | 'pipeline-3d'
  | 'ont-model' | 'ont-scenario' | 'ont-ripple' | 'ont-mitigation' | 'ont-execute' | 'ont-sense' | 'ont-sense-drafts' | 'ont-sense-ask' | 'ont-agent';

export interface NavItem { id: PageId; label: string; icon: React.ElementType; section?: string; }

export const NAV_ITEMS: NavItem[] = [
  { id: 'ask-cortex', label: 'Ask Cortex', icon: Sparkles },
  { id: 'overview', label: 'Executive Dashboard', icon: LayoutDashboard },
  { id: 'requisitions', label: 'Requisitions & Sourcing', icon: ClipboardList },
  { id: 'purchase-orders', label: 'POs & Contract Compliance', icon: FileSignature },
  { id: 'supplier-delivery', label: 'Supplier Delivery', icon: Truck },
  { id: 'invoices', label: 'Invoices & 3-Way Match', icon: FileText },
  { id: 'exceptions', label: 'Exceptions & Holds', icon: AlertTriangle },
  { id: 'payables', label: 'Payables & DPO', icon: Landmark },
  { id: 'payments', label: 'Payments & Discounts', icon: Banknote },
  { id: 'suppliers', label: 'Supplier 360 & Risk', icon: ShieldAlert },
  { id: 'ont-model', label: 'Ontology', icon: Share2, section: 'Ontology & scenarios' },
  { id: 'ont-scenario', label: 'Scenario Studio', icon: CloudLightning },
  { id: 'ont-ripple', label: 'Impact Map', icon: Waves },
  { id: 'ont-mitigation', label: 'Mitigation & Recovery', icon: Route },
  { id: 'ont-execute', label: 'Execute in S/4HANA', icon: Send },
  { id: 'ont-sense', label: 'Cortex Sense', icon: Radar },
  { id: 'ont-sense-drafts', label: 'Sense → Ontology', icon: FileSearch },
  { id: 'ont-sense-ask', label: 'Ask with Sense', icon: MessageSquareText },
  { id: 'ont-agent', label: 'Ontology Agent', icon: Bot },
  { id: 'data-sources', label: 'Data Sources', icon: Database, section: 'Data & engine' },
  { id: 'field-mapping', label: 'Field Mapping', icon: Columns3 },
  { id: 'sap-metadata', label: 'SAP Metadata', icon: BookOpen },
  { id: 'lineage', label: 'Sources & Lineage (dbt)', icon: GitBranch },
  { id: 'pipeline-3d', label: 'Pipeline in 3D', icon: Boxes },
];

export interface ExcludedPage { id: PageId; label: string; reason: string | null; }
interface SidebarProps { activePage: PageId; onNavigate: (page: PageId) => void; excluded?: ExcludedPage[]; }

export default function Sidebar({ activePage, onNavigate, excluded = [] }: SidebarProps) {
  const hidden = new Set<string>(excluded.map((e) => e.id));
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-gradient-to-b from-sf-dark to-sf-deeper text-white">
      <div className="flex flex-col gap-1.5 border-b border-white/10 px-5 py-4">
        <img src={`${import.meta.env.BASE_URL}snowflake_logo.svg`} alt="Snowflake" className="h-7 w-auto self-start" />
        <span className="text-lg font-bold leading-tight tracking-tight text-white">Procure to Pay</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.filter((item) => !hidden.has(item.id)).map((item) => {
            const Icon = item.icon; const active = activePage === item.id;
            return (
              <li key={item.id}>
                {item.section && <div className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-sf-pale/50">{item.section}</div>}
                <button onClick={() => onNavigate(item.id)}
                  className={cn('flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    active ? 'bg-sf-primary/20 text-sf-light font-medium' : 'text-sf-pale/80 hover:bg-white/5 hover:text-white')}>
                  <Icon className="h-4 w-4 shrink-0" />{item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {excluded.length > 0 && (
        <p className="border-t border-white/10 px-5 py-2 text-[10px] leading-relaxed text-sf-pale/50"
          title={excluded.map((e) => `${e.label}: ${e.reason ?? 'data source not available'}`).join('\n')}>
          Not included for this landscape: {excluded.map((e) => e.label).join(', ')}
        </p>
      )}
      <div className="border-t border-white/10 px-5 py-3">
        <p className="text-[10px] leading-relaxed text-sf-pale/50">SAP ECC · S/4HANA · BW · BDC · Procurement suite · Supplier portal · AP automation · Bank · Risk<br />dbt medallion · Cortex Agent · USD</p>
      </div>
    </aside>
  );
}
