import { LEAD_FILTER_STATUS_OPTIONS } from '../config/constants';

const requirementOptions = [
  { value: '', label: 'All Requirements' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'residential', label: 'Residential' },
];

const statusOptions = [
  { value: '', label: 'All Statuses' },
  ...LEAD_FILTER_STATUS_OPTIONS,
];

export default function LeadFilters({ filters, onChange, onReset }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          value={filters.search}
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Search name, phone, email, city"
          aria-label="Search leads"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none sm:col-span-2 lg:col-span-1"
        />

        <select
          value={filters.requirement}
          onChange={(event) => onChange('requirement', event.target.value)}
          aria-label="Filter by requirement"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          {requirementOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(event) => onChange('status', event.target.value)}
          aria-label="Filter by status"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          {statusOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.dateFrom}
          onChange={(event) => onChange('dateFrom', event.target.value)}
          aria-label="Date from"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <input
            type="date"
            value={filters.dateTo}
            onChange={(event) => onChange('dateTo', event.target.value)}
            aria-label="Date to"
            className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onReset}
            className="min-h-[42px] shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
