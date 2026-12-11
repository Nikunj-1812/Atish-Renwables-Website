import { ArrowRight } from "lucide-react";
import AdminLayout from "../layout/AdminLayout";
import { API_BASE_URL } from '../config/constants';

export default function SettingsPage() {
  const apiBaseUrl = API_BASE_URL;

  return (
    <AdminLayout
      title="Settings"
      subtitle="Environment and panel configuration"
    >
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <h3 className="text-lg font-semibold text-slate-900">
          Admin Panel Configuration
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Review current environment values and status workflow.
        </p>

        <div className="mt-4 grid gap-3 text-sm">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold text-slate-700">API Base URL</p>
            <p className="mt-1 break-all text-slate-600">{apiBaseUrl}</p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold text-slate-700">Lead Status Workflow</p>
            <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-slate-600">
              <span>New</span>
              <ArrowRight size={14} aria-hidden="true" />
              <span>In Progress</span>
              <ArrowRight size={14} aria-hidden="true" />
              <span>Converted / Rejected</span>
            </p>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}
