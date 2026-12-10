import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Edit3, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import AdminLayout from '../layout/AdminLayout';
import { SkeletonCardsGrid } from '../components/Skeleton';
import ConfirmModal from '../components/ConfirmModal';
import ImageDropzone from '../components/ImageDropzone';
import { resolveAssetUrl } from '../config/constants';
import { api } from '../services/api';

const initialForm = {
  title: '',
  type: 'registration',
  issuer: '',
  referenceNumber: '',
  validUntil: '',
  logoUrl: '',
  documentUrl: '',
  description: '',
  isVerified: true,
};

const TYPE_LABELS = {
  registration: 'Company Registration',
  empanelment: 'Empanelment',
  partnership: 'Authorized Brand Partner',
  certification: 'Certification',
};

export default function CredentialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const objectUrlRef = useRef('');

  const revokePreviewObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
  };

  useEffect(() => () => revokePreviewObjectUrl(), []);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getCredentials();
      setItems(response?.credentials || []);
    } catch (err) {
      setError(err.message || 'Failed to load credentials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreateModal = () => {
    revokePreviewObjectUrl();
    setEditingId('');
    setForm(initialForm);
    setPreviewUrl('');
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    revokePreviewObjectUrl();
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      type: item.type || 'registration',
      issuer: item.issuer || '',
      referenceNumber: item.referenceNumber || '',
      validUntil: item.validUntil || '',
      logoUrl: item.logoUrl || '',
      documentUrl: item.documentUrl || '',
      description: item.description || '',
      isVerified: Boolean(item.isVerified),
    });
    setPreviewUrl(item.logoUrl || '');
    setModalError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    revokePreviewObjectUrl();
    setModalOpen(false);
    setEditingId('');
    setModalError('');
    setSaving(false);
    setUploading(false);
    setUploadProgress(0);
  };

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving && !uploading) closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, saving, uploading]);

  const handleImageSelect = async (file) => {
    if (!file) return;
    revokePreviewObjectUrl();
    const localPreview = URL.createObjectURL(file);
    objectUrlRef.current = localPreview;
    setPreviewUrl(localPreview);
    setUploading(true);
    setUploadProgress(0);
    setModalError('');

    try {
      const uploaded = await api.uploadImage(file, (event) => {
        if (!event.total) return;
        setUploadProgress(Math.round((event.loaded * 100) / event.total));
      });
      setForm((prev) => ({ ...prev, logoUrl: uploaded.secureUrl }));
      setUploadProgress(100);
    } catch (err) {
      setModalError(err.message || 'Failed to upload badge/logo.');
      setPreviewUrl(form.logoUrl || '');
      revokePreviewObjectUrl();
    } finally {
      setUploading(false);
      window.setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError('');

    try {
      if (editingId) {
        await api.updateCredential(editingId, form);
      } else {
        await api.createCredential(form);
      }

      closeModal();
      await loadItems();
    } catch (err) {
      setModalError(err.message || 'Failed to save credential.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteCredential(deleteTarget._id);
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete credential.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Trust & Credentials" subtitle="Manage verified registrations, empanelments, certifications, and authorized brand partnerships.">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Only verified entries appear publicly on the website. Add official certificates, registration numbers, or partner authorizations.
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus size={16} />
          Add Credential
        </button>
      </div>

      {error ? <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p> : null}
      {loading ? <SkeletonCardsGrid count={3} /> : null}

      {!loading && items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <ShieldCheck size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="font-semibold text-slate-700">No verified credentials added yet</p>
          <p className="mt-1">Nothing is displayed on the public site until verified records are added here.</p>
        </div>
      ) : null}

      {!loading && items.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item._id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="grid gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                    {TYPE_LABELS[item.type] || item.type}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    item.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <CheckCircle2 size={12} />
                    {item.isVerified ? 'Verified & Live' : 'Draft / Hidden'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {item.logoUrl ? (
                    <img src={resolveAssetUrl(item.logoUrl)} alt={item.title} className="h-12 w-12 rounded-xl border border-slate-100 object-contain p-1" />
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-50 text-brand-700">
                      <Award size={20} />
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.issuer}</p>
                  </div>
                </div>

                {item.referenceNumber ? (
                  <p className="text-xs font-medium text-slate-600">Ref / Reg ID: {item.referenceNumber}</p>
                ) : null}
                {item.validUntil ? <p className="text-xs text-slate-500">Valid Until: {item.validUntil}</p> : null}
                {item.description ? <p className="text-sm text-slate-600">{item.description}</p> : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 size={14} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving && !uploading) closeModal();
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="credential-modal-title" className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 id="credential-modal-title" className="text-lg font-semibold text-slate-900">
                  {editingId ? 'Edit Credential' : 'Add Verified Credential'}
                </h3>
                <p className="text-sm text-slate-500">Publish only authentic registrations, empanelments, and brand partnerships.</p>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close credential modal" className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-5">
              {modalError ? <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{modalError}</p> : null}
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Title *
                  <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" required />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Type *
                  <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" required>
                    <option value="registration">Company Registration</option>
                    <option value="empanelment">Empanelment</option>
                    <option value="partnership">Authorized Brand Partner</option>
                    <option value="certification">Certification</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Issuing Authority / Partner *
                  <input value={form.issuer} onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" required />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Registration / Certificate No. (optional)
                  <input value={form.referenceNumber} onChange={(e) => setForm((p) => ({ ...p, referenceNumber: e.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Valid Until (optional)
                  <input value={form.validUntil} onChange={(e) => setForm((p) => ({ ...p, validUntil: e.target.value }))} placeholder="e.g. March 2028" className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Verification Document URL (optional)
                  <input type="url" value={form.documentUrl} onChange={(e) => setForm((p) => ({ ...p, documentUrl: e.target.value }))} placeholder="https://..." className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Description / Scope (optional)
                  <textarea rows="3" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none" />
                </label>
                <div className="md:col-span-2">
                  <p className="mb-1 text-sm font-medium text-slate-700">Partner / Authority Badge Logo (optional)</p>
                  <ImageDropzone previewUrl={previewUrl} uploading={uploading} progress={uploadProgress} onFileSelect={handleImageSelect} aspect="square" label="badge or logo" />
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                  <input type="checkbox" checked={form.isVerified} onChange={(e) => setForm((p) => ({ ...p, isVerified: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
                  Verified credential (publish on website)
                </label>
              </div>

              <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving || uploading} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Credential'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete credential?"
        message={deleteTarget ? `Remove "${deleteTarget.title}" permanently?` : ''}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
}

