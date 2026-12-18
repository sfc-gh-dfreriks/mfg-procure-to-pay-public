import { Sparkles } from 'lucide-react';
import AskCortex from '@/components/AskCortex';
import ASK_TOPICS from '@/ask_topics.json';

const SUGGESTIONS = ASK_TOPICS.askCortexPage.suggestions;

export default function AskCortexPage() {
  return (
    <div className="max-w-4xl space-y-4">
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-sky-50/60 p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-indigo-700">
          <Sparkles className="h-4 w-4" /> Cortex procure-to-pay analysis
        </div>
        <p className="mt-1 text-sm text-gray-600">
          Ask a question across requisitions and sourcing, POs and contract compliance, supplier delivery, invoices and 3-way match, payables and DPO, payments and discounts. Cortex answers from live facts in the consumption-layer marts.</p>
      </div>
      <AskCortex topic="general" label="Analyse procure-to-pay performance" suggestions={SUGGESTIONS} />
    </div>
  );
}
