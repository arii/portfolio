import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ConsultingCallout() {
  return (
    <aside aria-label="Consulting" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/40 p-4 sm:p-5">
      <p className="text-sm text-text-body">Working on a similar problem?</p>
      <Link to="/consulting/" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-accent underline-offset-4 hover:underline">
        Discuss your project
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </aside>
  );
}
