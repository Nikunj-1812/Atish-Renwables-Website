import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  MessageSquareQuote,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import AdminLayout from "../layout/AdminLayout";
import { SkeletonCardsGrid } from "../components/Skeleton";
import ConfirmModal from "../components/ConfirmModal";
import ImageDropzone from "../components/ImageDropzone";
import { resolveAssetUrl } from "../config/constants";
import { api } from "../services/api";

const initialForm = {
  clientName: "",
  roleOrCompany: "",
  location: "",
  projectCategory: "",
  systemSizeKw: "",
  quote: "",
  rating: "5",
  imageUrl: "",
  isVerified: true,
};

export default function TestimonialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const objectUrlRef = useRef("");

  const revokePreviewObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = "";
    }
  };

  useEffect(() => () => revokePreviewObjectUrl(), []);

  const loadItems = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getTestimonials();
      setItems(response?.testimonials || []);
    } catch (err) {
      setError(err.message || "Failed to load testimonials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreateModal = () => {
    revokePreviewObjectUrl();
    setEditingId("");
    setForm(initialForm);
    setPreviewUrl("");
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    revokePreviewObjectUrl();
    setEditingId(item._id);
    setForm({
      clientName: item.clientName || "",
      roleOrCompany: item.roleOrCompany || "",
      location: item.location || "",
      projectCategory: item.projectCategory || "",
      systemSizeKw: item.systemSizeKw ?? "",
      quote: item.quote || "",
      rating: String(item.rating ?? 5),
      imageUrl: item.imageUrl || "",
      isVerified: Boolean(item.isVerified),
    });
    setPreviewUrl(item.imageUrl || "");
    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    revokePreviewObjectUrl();
    setModalOpen(false);
    setEditingId("");
    setModalError("");
    setSaving(false);
    setUploading(false);
    setUploadProgress(0);
  };

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving && !uploading) closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving, uploading]);

  const handleImageSelect = async (file) => {
    if (!file) return;
    revokePreviewObjectUrl();
    const localPreview = URL.createObjectURL(file);
    objectUrlRef.current = localPreview;
    setPreviewUrl(localPreview);
    setUploading(true);
    setUploadProgress(0);
    setModalError("");

    try {
      const uploaded = await api.uploadImage(file, (event) => {
        if (!event.total) return;
        setUploadProgress(Math.round((event.loaded * 100) / event.total));
      });
      setForm((prev) => ({ ...prev, imageUrl: uploaded.secureUrl }));
      setUploadProgress(100);
    } catch (err) {
      setModalError(err.message || "Failed to upload image.");
      setPreviewUrl(form.imageUrl || "");
      revokePreviewObjectUrl();
    } finally {
      setUploading(false);
      window.setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError("");

    try {
      const payload = {
        ...form,
        systemSizeKw:
          form.systemSizeKw !== "" && form.systemSizeKw !== null
            ? Number(form.systemSizeKw)
            : null,
        rating: Number(form.rating || 5),
      };

      if (editingId) {
        await api.updateTestimonial(editingId, payload);
      } else {
        await api.createTestimonial(payload);
      }

      closeModal();
      await loadItems();
    } catch (err) {
      setModalError(err.message || "Failed to save testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTestimonial(deleteTarget._id);
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      setError(err.message || "Failed to delete testimonial.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Verified Testimonials"
      subtitle="Only verified customer reviews appear publicly on Home and About pages."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Add real customer reviews after installation handover. Unverified
          entries stay hidden from the public site.
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus size={16} />
          Add Testimonial
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700"
        >
          {error}
        </p>
      ) : null}
      {loading ? <SkeletonCardsGrid count={3} /> : null}

      {!loading && items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <MessageSquareQuote
            size={32}
            className="mx-auto mb-3 text-slate-300"
          />
          <p className="font-semibold text-slate-700">
            No testimonials added yet
          </p>
          <p className="mt-1">
            The public testimonials section remains hidden until at least one
            verified review is added here.
          </p>
        </div>
      ) : null}

      {!loading && items.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <div className="grid gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.isVerified
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <CheckCircle2 size={12} />
                    {item.isVerified ? "Verified & Live" : "Draft / Hidden"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star size={13} fill="currentColor" />
                    {item.rating}/5
                  </span>
                </div>

                {item.imageUrl ? (
                  <img
                    src={resolveAssetUrl(item.imageUrl)}
                    alt={item.clientName}
                    className="h-36 w-full rounded-xl object-cover"
                  />
                ) : null}

                <p className="text-sm leading-6 text-slate-700">
                  "{item.quote}"
                </p>

                <div className="border-t border-slate-100 pt-3">
                  <p className="font-semibold text-slate-900">
                    {item.clientName}
                  </p>
                  {item.roleOrCompany ? (
                    <p className="text-xs text-slate-500">
                      {item.roleOrCompany}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-slate-500">
                    {[
                      item.location,
                      item.projectCategory,
                      item.systemSizeKw ? `${item.systemSizeKw} kW` : "",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Verified customer"}
                  </p>
                </div>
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
            if (e.target === e.currentTarget && !saving && !uploading)
              closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-modal-title"
            className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3
                  id="testimonial-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  {editingId ? "Edit Testimonial" : "Add Verified Testimonial"}
                </h3>
                <p className="text-sm text-slate-500">
                  Record only genuine feedback from completed Atish Renewables
                  installations.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close testimonial modal"
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[80vh] overflow-y-auto p-5"
            >
              {modalError ? (
                <p
                  role="alert"
                  className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700"
                >
                  {modalError}
                </p>
              ) : null}
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Client Name *
                  <input
                    value={form.clientName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientName: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Role / Company (optional)
                  <input
                    value={form.roleOrCompany}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, roleOrCompany: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Location (optional)
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, location: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Category (optional)
                  <select
                    value={form.projectCategory}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        projectCategory: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="">Not specified</option>
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  System Size kW (optional)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.systemSizeKw}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, systemSizeKw: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Rating (1 to 5)
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, rating: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Client Quote *
                  <textarea
                    rows="4"
                    value={form.quote}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quote: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <div className="md:col-span-2">
                  <p className="mb-1 text-sm font-medium text-slate-700">
                    Installation / Client Photo (optional)
                  </p>
                  <ImageDropzone
                    previewUrl={previewUrl}
                    uploading={uploading}
                    progress={uploadProgress}
                    onFileSelect={handleImageSelect}
                    label="installation photo"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.isVerified}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isVerified: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Verified client testimonial (show on public website)
                </label>
              </div>

              <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Testimonial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete testimonial?"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.clientName}" testimonial permanently?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
}
