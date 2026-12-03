import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Laptop,
  Smartphone,
  CalendarDays,
  UsersRound,
  Pencil,
  Trash2,
  Search,
  FolderKanban,
  CircleCheck,
  Clock3,
  Ban,
  Plus,
  X,
  Eye,
} from "lucide-react";

import CreateProject from "../../components/forms/hradmin/CreateProject";
import EditProject from "../../components/forms/hradmin/EditProject";
import View from "../../components/forms/hradmin/View";
import { hrService } from "../../services/hr.service";

function formatDate(dateString) {
  if (!dateString) return "Not scheduled";

  return new Date(dateString + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDateValue(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const statusConfig = {
  PLANNED: {
    label: "Planned",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  ACTIVE: {
    label: "Active",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  COMPLETED: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  ON_HOLD: {
    label: "On Hold",
    className: "border-orange-200 bg-orange-50 text-orange-700",
    dot: "bg-orange-500",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
};

function ProjectRow({
  project,
  onView,
  onEdit,
  onCancel,
  onPermanentDelete,
  onDeadlineChange,
}) {
  const dateInputRef = useRef(null);
  const isCancelled = project.status === "CANCELLED";
  const currentDeadline = getDateValue(project.endDate);
  const currentStatus = statusConfig[project.status] || statusConfig.PLANNED;
  const technologies = project.technology
    ? project.technology.split(",").map((item) => item.trim()).filter(Boolean)
    : [];
  const students = project.students || [];

  const openDatePicker = (event) => {
    event.stopPropagation();
    if (isCancelled || !dateInputRef.current) return;

    if (typeof dateInputRef.current.showPicker === "function") {
      dateInputRef.current.showPicker();
    } else {
      dateInputRef.current.focus();
    }
  };

  const changeDeadline = (event) => {
    event.stopPropagation();
    const nextDate = event.target.value;
    if (!nextDate || (currentDeadline && nextDate <= currentDeadline)) return;
    onDeadlineChange(nextDate);
  };

  return (
    <tr className="border-b border-slate-100 transition hover:bg-slate-50/70">
      <td className="min-w-[250px] px-5 py-4">
        <button
          type="button"
          onClick={onView}
          className="group flex max-w-full items-start gap-3 text-left"
          title="View project details"
        >
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
            {project.type === "mobile" ? <Smartphone size={17} /> : <Laptop size={17} />}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700">
              {project.title || "Untitled project"}
            </span>
            <span className="mt-1 block max-w-[300px] truncate text-xs text-slate-500">
              {project.description || "No description provided"}
            </span>
          </span>
        </button>
      </td>

      <td className="min-w-[170px] px-4 py-4">
        <div className="flex max-w-[210px] flex-wrap gap-1.5">
          {technologies.length ? (
            technologies.slice(0, 3).map((technology, index) => (
              <span
                key={`${technology}-${index}`}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600"
              >
                {technology}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">Not specified</span>
          )}
          {technologies.length > 3 && (
            <span className="px-1 py-1 text-[11px] text-slate-400">
              +{technologies.length - 3}
            </span>
          )}
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-4">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium ${currentStatus.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${currentStatus.dot}`} />
          {currentStatus.label}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays size={15} className="shrink-0 text-slate-400" />
          <span>{formatDate(project.endDate)}</span>
          {!isCancelled && (
            <button
              type="button"
              onClick={openDatePicker}
              title="Change deadline"
              className="relative ml-1 rounded p-1 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
            >
              <Pencil size={13} />
              <input
                ref={dateInputRef}
                type="date"
                value={currentDeadline}
                min={currentDeadline || undefined}
                onChange={changeDeadline}
                onClick={(event) => event.stopPropagation()}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label={`Change deadline for ${project.title}`}
              />
            </button>
          )}
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-4">
        <span className="inline-flex items-center gap-2 text-sm text-slate-600">
          <UsersRound size={15} className="text-slate-400" />
          {students.length} assigned
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onView}
            title="View details"
            aria-label={`View ${project.title}`}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
          >
            <Eye size={15} />
          </button>
          {!isCancelled && (
            <>
              <button
                type="button"
                onClick={onEdit}
                title="Edit project"
                aria-label={`Edit ${project.title}`}
                className="rounded-lg border border-slate-200 bg-white p-2 text-blue-700 transition hover:border-blue-200 hover:bg-blue-50"
              >
                <Pencil size={15} />
              </button>
              <button
                type="button"
                onClick={onCancel}
                title="Cancel project"
                aria-label={`Cancel ${project.title}`}
                className="rounded-lg border border-slate-200 bg-white p-2 text-amber-700 transition hover:border-amber-200 hover:bg-amber-50"
              >
                <Ban size={15} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onPermanentDelete}
            title="Permanently delete project"
            aria-label={`Permanently delete ${project.title}`}
            className="rounded-lg border border-slate-200 bg-white p-2 text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const fetchProjects = async () => {
    try {
      setError("");
      setLoading(true);
      const res = await hrService.getAllProjects();
      setProjects(res.data || []);
    } catch (err) {
      console.error("Load projects error:", err);
      setError("Failed to load projects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const stats = useMemo(
    () => ({
      total: projects.length,
      active: projects.filter((project) => project.status === "ACTIVE").length,
      planned: projects.filter((project) => project.status === "PLANNED").length,
      completed: projects.filter((project) => project.status === "COMPLETED").length,
      cancelled: projects.filter((project) => project.status === "CANCELLED").length,
    }),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        !searchValue ||
        project.title?.toLowerCase().includes(searchValue) ||
        project.description?.toLowerCase().includes(searchValue) ||
        project.technology?.toLowerCase().includes(searchValue);
      const matchesStatus = statusFilter === "ALL" || project.status === statusFilter;
      const matchesType = typeFilter === "ALL" || project.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [projects, search, statusFilter, typeFilter]);

  const handleDeadlineChange = async (projectId, newDeadline) => {
    try {
      await hrService.updateProject(projectId, { endDate: newDeadline });
      await fetchProjects();
    } catch (err) {
      console.error("Update deadline error:", err);
      alert(err.response?.data?.message || err.message || "Failed to update deadline");
    }
  };

  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${project.title}"? The project will be marked as CANCELLED.`
    );
    if (!confirmed) return;

    try {
      await hrService.deleteProject(project.id);
      if (selectedProject?.id === project.id) setSelectedProject(null);
      await fetchProjects();
      alert("Project cancelled successfully.");
    } catch (err) {
      console.error("Cancel project error:", err);
      alert(err.response?.data?.message || err.message || "Failed to cancel project");
    }
  };

  const handlePermanentDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${project.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await hrService.permanentlyDeleteProject(project.id);
      if (selectedProject?.id === project.id) setSelectedProject(null);
      await fetchProjects();
      alert("Project permanently deleted successfully.");
    } catch (err) {
      console.error("Permanent delete project error:", err);
      alert(
        err.response?.data?.message ||
          err.message ||
          "Failed to permanently delete project"
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-7">
        {/* PAGE HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
              <FolderKanban size={15} />
              HR Administration
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage projects, deadlines and student assignments in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
          >
            <Plus size={17} />
            Create Project
          </button>
        </div>

        {/* COMPACT PROJECT SUMMARY */}
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-5">
          <div className="grid grid-cols-2 gap-4 divide-slate-200 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x">
            <div className="px-1 lg:px-4">
              <p className="text-xs font-medium text-slate-500">Total Projects</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{stats.total}</p>
            </div>
            <div className="px-1 lg:px-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><CircleCheck size={13} /> Active</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{stats.active}</p>
            </div>
            <div className="px-1 lg:px-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Clock3 size={13} /> Planned</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{stats.planned}</p>
            </div>
            <div className="px-1 lg:px-4">
              <p className="text-xs font-medium text-slate-500">Completed</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{stats.completed}</p>
            </div>
            <div className="px-1 lg:px-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Ban size={13} /> Cancelled</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{stats.cancelled}</p>
            </div>
          </div>
        </section>

        {/* PROJECT TABLE */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-900">All Projects</h2>
              <p className="mt-1 text-xs text-slate-500">View and manage your internship projects</p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex">
              <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 focus-within:border-blue-400 sm:w-60">
                <Search size={16} className="shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search projects..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
                {search && (
                  <button type="button" onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-700" aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-400"
                aria-label="Filter by status"
              >
                <option value="ALL">All Status</option>
                <option value="PLANNED">Planned</option>
                <option value="ACTIVE">Active</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-400"
                aria-label="Filter by project type"
              >
                <option value="ALL">All Types</option>
                <option value="web">Web</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
            <p className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-800">{filteredProjects.length}</span> of{" "}
              <span className="font-semibold text-slate-800">{projects.length}</span> projects
            </p>
            {(search || statusFilter !== "ALL" || typeFilter !== "ALL") && (
              <button type="button" onClick={clearFilters} className="text-xs font-semibold text-blue-700 hover:text-blue-900">
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-56 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-100 border-t-blue-600" />
                <p className="mt-3 text-sm text-slate-500">Loading projects...</p>
              </div>
            </div>
          ) : error ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm text-rose-600">{error}</p>
              <button type="button" onClick={fetchProjects} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">
                Try Again
              </button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
              <FolderKanban size={30} className="text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-700">
                {projects.length === 0 ? "No projects created yet" : "No matching projects found"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {projects.length === 0 ? "Create your first project to get started." : "Try changing your search or filters."}
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50/80">
                    <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Project</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Technology</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Deadline</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Students</th>
                    <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project) => (
                    <ProjectRow
                      key={project.id}
                      project={project}
                      onView={() => setSelectedProject(project)}
                      onEdit={() => {
                        setSelectedProject(null);
                        setEditingProject(project);
                      }}
                      onCancel={() => handleDeleteProject(project)}
                      onPermanentDelete={() => handlePermanentDeleteProject(project)}
                      onDeadlineChange={(newDeadline) => handleDeadlineChange(project.id, newDeadline)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* PROJECT DETAILS */}
      {selectedProject && (
        <View project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}

      {/* CREATE PROJECT */}
      {showCreateModal && (
        <CreateProject onClose={() => setShowCreateModal(false)} onCreated={fetchProjects} />
      )}

      {/* EDIT PROJECT */}
      {editingProject && (
        <EditProject
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdated={fetchProjects}
        />
      )}
    </div>
  );
}

export default Projects;
