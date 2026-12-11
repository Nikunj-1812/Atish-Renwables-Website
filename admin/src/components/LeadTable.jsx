import { ArrowDown, ArrowDownUp, ArrowUp, Eye, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'city', label: 'City' },
  { key: 'requirement', label: 'Requirement' },
  { key: 'monthlyBill', label: 'Monthly Bill' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Date' },
];

export default function LeadTable({ leads, sortBy, sortOrder, onSort, onView, onDelete, updatingId }) {
  return (
    <>
      {/* Mobile-first card layout (< 768px) */}
      <div className="grid gap-3 md:hidden">
        {leads.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500 shadow-card">
            No leads found.
          </div>
        ) : (
          leads.map((lead) => (
            <article key={lead._id} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">{lead.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {lead.city || '—'} · {new Date(lead.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={lead.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Phone</span>
                  <span className="mt-0.5 block break-all font-medium text-slate-800">{lead.phone || '—'}</span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Type / Bill</span>
                  <span className="mt-0.5 block capitalize font-medium text-slate-800">
                    {lead.requirement || '—'}{lead.monthlyBill ? ` · ₹${lead.monthlyBill}` : ''}
                  </span>
                </div>
                {lead.email ? (
                  <div className="col-span-2 min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Email</span>
                    <span className="mt-0.5 block break-all font-medium text-slate-800">{lead.email}</span>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onView(lead._id)}
                  aria-label={`View lead ${lead.name}`}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={14} aria-hidden="true" />
                  View
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(lead._id)}
                  disabled={updatingId === lead._id}
                  aria-label={`Delete lead ${lead.name}`}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop table layout (>= 768px) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-[0.08em] text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => onSort(column.key)}
                    className="inline-flex items-center gap-1"
                  >
                    {column.label}
                    {sortBy === column.key ? (
                      sortOrder === 'asc' ? <ArrowUp size={13} aria-hidden="true" /> : <ArrowDown size={13} aria-hidden="true" />
                    ) : (
                      <ArrowDownUp size={13} aria-hidden="true" />
                    )}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                  No leads found.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id} className="border-b border-slate-100 text-slate-700 last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{lead.name}</td>
                  <td className="px-4 py-3">{lead.phone}</td>
                  <td className="px-4 py-3">{lead.email}</td>
                  <td className="px-4 py-3">{lead.city}</td>
                  <td className="px-4 py-3 capitalize">{lead.requirement}</td>
                  <td className="px-4 py-3">{lead.monthlyBill ? `INR ${lead.monthlyBill}` : '-'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-4 py-3">{new Date(lead.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onView(lead._id)}
                        aria-label={`View lead ${lead.name}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                      >
                        <Eye size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(lead._id)}
                        disabled={updatingId === lead._id}
                        aria-label={`Delete lead ${lead.name}`}
                        className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
