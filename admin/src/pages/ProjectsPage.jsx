import { useEffect, useMemo, useRef, useState } from 'react';
import { Edit3, FolderKanban, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../layout/AdminLayout';
import { SkeletonCardsGrid } from '../components/Skeleton';
import ConfirmModal from '../components/ConfirmModal';
import ImageDropzone from '../components/ImageDropzone';
import { resolveAssetUrl } from '../config/constants';
import { api } from '../services/api';

const initialForm = {
  projectName: "",
  imageUrl: "",
  location: "",
  city: "",
  district: "",
  category: "residential",
  systemSizeKw: "",
  description: "",
  caseStudy: "",
  isMegaProject: false,
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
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
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [seedingDefaults, setSeedingDefaults] = useState(false);
  const objectUrlRef = useRef("");

  const revokePreviewObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = "";
    }
  };

  useEffect(() => () => revokePreviewObjectUrl(), []);

  const featuredProjects = useMemo(
    () => projects.filter((project) => project.isMegaProject),
    [projects],
  );
  const featuredProject = featuredProjects[0] || null;
  const regularProjects = useMemo(
    () => projects.filter((project) => !project.isMegaProject),
    [projects],
  );

  const fetchProjects = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getProjects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    revokePreviewObjectUrl();
    setEditingId("");
    setForm(initialForm);
    setPreviewUrl("");
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    revokePreviewObjectUrl();
    setEditingId(project._id);
    setForm({
      projectName: project.projectName || "",
      imageUrl: project.imageUrl || "",
      location: project.location || "",
      city: project.city || "",
      district: project.district || "",
      category: project.category || "residential",
      systemSizeKw: project.systemSizeKw ?? "",
      description: project.description || "",
      caseStudy: project.caseStudy || "",
      isMegaProject: Boolean(project.isMegaProject),
    });
    setPreviewUrl(project.imageUrl || "");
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
        const progress = Math.round((event.loaded * 100) / event.total);
        setUploadProgress(progress);
      });

      setForm((prev) => ({ ...prev, imageUrl: uploaded.secureUrl }));
      setUploadProgress(100);
    } catch (err) {
      setModalError(err.message || "Failed to upload project image.");
      setPreviewUrl(form.imageUrl || "");
      revokePreviewObjectUrl();
    } finally {
      setUploading(false);
      window.setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.imageUrl) {
      setModalError("Please upload a project image before saving.");
      return;
    }

    setSaving(true);
    setModalError("");

    try {
      const payload = {
        ...form,
        systemSizeKw: Number(form.systemSizeKw),
      };

      if (editingId) {
        await api.updateProject(editingId, payload);
      } else {
        await api.createProject(payload);
      }

      await fetchProjects();
      closeModal();
    } catch (err) {
      setModalError(err.message || "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (project) => {
    setDeleteTarget(project);
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    setError("");
    try {
      await api.deleteProject(deleteTarget._id);
      setDeleteTarget(null);
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSeedDefaults = async () => {
    setSeedingDefaults(true);
    setError("");
    try {
      await api.seedDefaultProjects();
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Failed to load default projects.");
    } finally {
      setSeedingDefaults(false);
    }
  };

  const confirmDeleteAllProjects = async () => {
    setDeletingAll(true);
    setError("");
    try {
      await api.deleteAllProjects();
      setConfirmDeleteAll(false);
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Failed to delete all projects.");
    } finally {
      setDeletingAll(false);
    }
  };

  return (
    <AdminLayout
      title="Projects"
      subtitle="Manage public case studies and featured installations"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Add, edit, and feature projects without changing the public layout.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {!loading && projects.length === 0 ? (
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={seedingDefaults}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <FolderKanban size={14} aria-hidden="true" />
              {seedingDefaults ? "Loading Defaults..." : "Load Default Projects"}
            </button>
          ) : null}
          {!loading && projects.length > 0 ? (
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
            onClick={openCreateModal}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus size={14} aria-hidden="true" />
            Add Project
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700"
        >
          {error}
        </p>
      ) : null}
      {loading ? <SkeletonCardsGrid count={6} /> : null}

      {!loading && featuredProjects.length > 0 ? (
        <section className="mb-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-brand-700">
            <FolderKanban size={16} />
            Featured Projects
          </div>

          {featuredProjects.length === 1 ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
                <img
                  src={resolveAssetUrl(featuredProject.imageUrl)}
                  alt={featuredProject.projectName}
                  className="h-56 w-full rounded-2xl object-cover"
                  loading="lazy"
                />
                <div className="grid content-center gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                      Mega Project
                    </span>
                    {featuredProject.isDefault && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Default
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {featuredProject.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {featuredProject.systemSizeKw} kW
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {featuredProject.projectName}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {featuredProject.location} · {featuredProject.city},{" "}
                    {featuredProject.district}
                  </p>
                  <p className="text-sm leading-6 text-slate-600">
                    {featuredProject.description}
                  </p>
                  <div className="flex flex-wrap gap-2 text-sm text-slate-500">
                    <span className="rounded-lg bg-slate-50 px-3 py-2">
                      Case Study: {featuredProject.caseStudy || "Not Available"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(featuredProject)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(featuredProject)}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featuredProjects.map((project) => (
                <article
                  key={project._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
                >
                  <div className="relative">
                    <img src={resolveAssetUrl(project.imageUrl)} alt={project.projectName} className="h-44 w-full object-cover" loading="lazy" />
                    <span className="absolute left-3 top-3 rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">Mega Project</span>
                  </div>
                  <div className="grid gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {project.projectName}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {project.location}
                        </p>
                      </div>
                      {project.isDefault && (
                        <span className="flex-shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 whitespace-nowrap">
                          Default
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>
                        {project.city}, {project.district}
                      </span>
                      <span className="font-semibold text-brand-700">
                        {project.systemSizeKw} kW
                      </span>
                    </div>

                    <p className="text-sm leading-6 text-slate-600">
                      {project.description}
                    </p>
                    <p className="text-sm text-slate-500">
                      Case Study: {project.caseStudy || "Not Available"}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </section>
      ) : null}

      {!loading ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {regularProjects.map((project) => (
            <article
              key={project._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
            >
              <div className="relative">
                <img src={resolveAssetUrl(project.imageUrl)} alt={project.projectName} className="h-44 w-full object-cover" loading="lazy" />
                <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700">{project.category}</span>
              </div>
              <div className="grid gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {project.projectName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {project.location}
                    </p>
                  </div>
                  {project.isDefault && (
                    <span className="flex-shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 whitespace-nowrap">
                      Default
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>
                    {project.city}, {project.district}
                  </span>
                  <span className="font-semibold text-brand-700">
                    {project.systemSizeKw} kW
                  </span>
                </div>

                <p className="text-sm leading-6 text-slate-600">
                  {project.description}
                </p>
                <p className="text-sm text-slate-500">
                  Case Study: {project.caseStudy || "Not Available"}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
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
            aria-labelledby="project-modal-title"
            className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3
                  id="project-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  {editingId ? "Edit Project" : "Add Project"}
                </h3>
                <p className="text-sm text-slate-500">
                  Upload images via drag and drop and save only the secure
                  Cloudinary URL.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close project modal"
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} aria-hidden="true" />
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
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Project Name
                  <input
                    value={form.projectName}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        projectName: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>

                <div className="md:col-span-2">
                  <ImageDropzone
                    previewUrl={previewUrl}
                    uploading={uploading}
                    progress={uploadProgress}
                    onFileSelect={handleImageSelect}
                  />
                </div>

                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Location
                  <input
                    value={form.location}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        location: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  City
                  <input
                    value={form.city}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, city: event.target.value }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  District
                  <input
                    value={form.district}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        district: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  Category
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        category: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  >
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                  System Size (kW)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.systemSizeKw}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        systemSizeKw: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>

                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Description
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                    rows="4"
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Case Study (optional)
                  <textarea
                    value={form.caseStudy}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        caseStudy: event.target.value,
                      }))
                    }
                    rows="3"
                    className="rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </label>

                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.isMegaProject}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        isMegaProject: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Mega Project / Featured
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
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Project"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete project"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.projectName}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={confirmDeleteAll}
        title="Delete all projects?"
        message="All projects (including default projects) will be permanently removed. You can re-import defaults later."
        confirmLabel="Delete All Projects"
        loading={deletingAll}
        onConfirm={confirmDeleteAllProjects}
        onCancel={() => setConfirmDeleteAll(false)}
      />
    </AdminLayout>
  );
}
