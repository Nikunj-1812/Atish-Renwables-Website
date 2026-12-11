import { useEffect, useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import AdminLayout from '../layout/AdminLayout';
import { SkeletonTable } from '../components/Skeleton';
import ConfirmModal from '../components/ConfirmModal';
import LeadFilters from '../components/LeadFilters';
import LeadTable from '../components/LeadTable';
import Pagination from '../components/Pagination';
import LeadDetailModal from '../components/LeadDetailModal';
import { api } from '../services/api';

const initialFilters = {
  search: '',
  requirement: '',
  status: '',
  dateFrom: '',
  dateTo: '',
};

export default function LeadsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [leadsData, setLeadsData] = useState({ leads: [], pagination: { page: 1, totalPages: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [selectedLead, setSelectedLead] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [savingLead, setSavingLead] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  const query = useMemo(
    () => ({ ...filters, page, limit: 10, sortBy, sortOrder }),
    [filters, page, sortBy, sortOrder]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const fetchLeads = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getLeads(query);
      setLeadsData({ leads: data.leads || [], pagination: data.pagination || { page: 1, totalPages: 1 } });
    } catch (err) {
      setError(err.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(column);
    setSortOrder('asc');
  };

  const handleViewLead = async (id) => {
    setUpdatingId(id);
    try {
      const data = await api.getLeadDetail(id);
      setSelectedLead(data);
      setModalOpen(true);
    } catch (err) {
      setError(err.message || 'Failed to load lead details.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleDeleteLead = (id) => {
    setConfirmDeleteId(id);
  };

  const confirmDeleteLead = async () => {
    if (!confirmDeleteId) return;
    setUpdatingId(confirmDeleteId);
    try {
      await api.deleteLead(confirmDeleteId);
      setConfirmDeleteId('');
      await fetchLeads();
    } catch (err) {
      setError(err.message || 'Failed to delete lead.');
    } finally {
      setUpdatingId('');
    }
  };

  const confirmDeleteAllLeads = async () => {
    setDeletingAll(true);
    setError('');
    try {
      await api.deleteAllLeads();
      setConfirmDeleteAll(false);
      setPage(1);
      await fetchLeads();
    } catch (err) {
      setError(err.message || 'Failed to delete all leads.');
    } finally {
      setDeletingAll(false);
    }
  };

  const handleSaveLead = async (payload) => {
    if (!selectedLead?._id) {
      return;
    }

    setSavingLead(true);
    try {
      const updated = await api.updateLead(selectedLead._id, payload);
      setSelectedLead(updated);
      await fetchLeads();
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to update lead.');
    } finally {
      setSavingLead(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await api.exportLeadsCsv({ ...filters, sortBy, sortOrder });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `leads-${Date.now()}.csv`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Failed to export leads.');
    }
  };

  return (
    <AdminLayout title="Leads" subtitle="Search, filter, update and export your CRM leads">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">Manage and track lead lifecycle efficiently.</p>
        <div className="flex flex-wrap items-center gap-2">
          {!loading && leadsData.leads.length > 0 ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 size={14} aria-hidden="true" />
              Delete All
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Download size={14} aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <LeadFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => {
          setFilters(initialFilters);
          setPage(1);
        }}
      />

      {error ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p> : null}
      {loading ? <div className="mt-4"><SkeletonTable rows={6} /></div> : null}

      {!loading ? (
        <>
          <div className="mt-4">
            <LeadTable
              leads={leadsData.leads}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onView={handleViewLead}
              onDelete={handleDeleteLead}
              updatingId={updatingId}
            />
          </div>

          <Pagination
            page={leadsData.pagination.page || 1}
            totalPages={leadsData.pagination.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      ) : null}

      <LeadDetailModal
        lead={selectedLead}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveLead}
        saving={savingLead}
      />

      <ConfirmModal
        open={Boolean(confirmDeleteId)}
        title="Delete lead"
        message="This lead will be permanently removed from the CRM."
        confirmLabel="Delete Lead"
        loading={Boolean(confirmDeleteId && updatingId === confirmDeleteId)}
        onConfirm={confirmDeleteLead}
        onCancel={() => setConfirmDeleteId('')}
      />

      <ConfirmModal
        open={confirmDeleteAll}
        title="Delete all leads?"
        message="All leads in the CRM will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete All Leads"
        loading={deletingAll}
        onConfirm={confirmDeleteAllLeads}
        onCancel={() => setConfirmDeleteAll(false)}
      />
    </AdminLayout>
  );
}
