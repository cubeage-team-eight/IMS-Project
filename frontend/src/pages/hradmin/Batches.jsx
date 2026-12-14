
import React, { useEffect, useState } from "react";
import {
  Trash2,
  AlertTriangle,
  X,
  Users,
  CheckCircle,
} from "lucide-react";
import CreateBatchForm from "../../components/forms/hradmin/CreateBatchForm.jsx";
import BatchModal from "../../components/forms/hradmin/BatchModal.jsx";
import { hrService } from "../../services/hr.service.js";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function Batches() {
  const [batches, setBatches] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewLoading, setViewLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Bulk student assignment states
  const [assignTarget, setAssignTarget] = useState(null);
  const [unassignedStudents, setUnassignedStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");

  const loadBatches = async () => {
    try {
      setError("");
      const response = await hrService.getAllBatches();
      setBatches(response.data || []);
    } catch (err) {
      console.error("Failed to load batches:", err);
      setError("Failed to load batches. Please check the server connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  // View Batch
  const handleViewBatch = async (batch) => {
    try {
      setError("");
      setViewLoading(true);

      const response = await hrService.getBatchById(batch.id);
      const detailedBatch = response.data?.data || response.data || response;

      setSelectedBatch(detailedBatch);
    } catch (err) {
      console.error("Failed to load batch details:", err);
      setError(
        err.response?.data?.message || "Failed to load batch details."
      );
    } finally {
      setViewLoading(false);
    }
  };

  // Create Batch
  const handleCreate = async (form) => {
    try {
      setError("");

      await hrService.createBatch({
        name: form.title.trim(),
        designation: form.title.trim(),
        startDate: form.startDate,
        endDate: form.endDate || null,
        mentorId: form.mentorId || null,
        capacity: Number(form.capacity),
      });

      await loadBatches();
      setIsCreateOpen(false);
    } catch (err) {
      console.error("Failed to create batch:", err);
      setError(
        err.response?.data?.message ||
          "Batch creation failed. Please check the required fields."
      );
    }
  };

  // Open Assign Students Modal
  const handleOpenAssignModal = async (batch) => {
    setAssignTarget(batch);
    setUnassignedStudents([]);
    setSelectedStudentIds([]);
    setAssignError("");
    setStudentsLoading(true);

    try {
      const response = await hrService.getUnassignedStudents();
      setUnassignedStudents(response.data || []);
    } catch (err) {
      console.error("Failed to load unassigned students:", err);
      setAssignError(
        err.response?.data?.message ||
          "Failed to load unassigned students."
      );
    } finally {
      setStudentsLoading(false);
    }
  };

  // Close Assign Students Modal
  const handleCloseAssignModal = () => {
    if (assigning) return;

    setAssignTarget(null);
    setUnassignedStudents([]);
    setSelectedStudentIds([]);
    setAssignError("");
  };

  // Select / Deselect Student
  const handleStudentSelection = (studentId) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Select All Students
  const handleSelectAll = () => {
    if (selectedStudentIds.length === unassignedStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(unassignedStudents.map((student) => student.id));
    }
  };

  // Bulk Assign Students
  const handleAssignStudents = async () => {
    if (!assignTarget?.id || selectedStudentIds.length === 0) return;

    try {
      setAssigning(true);
      setAssignError("");

      const response = await hrService.assignStudentsToBatch(
        assignTarget.id,
        selectedStudentIds
      );

      const assignedCount =
        response.data?.assignedCount || selectedStudentIds.length;

      setSuccess(`${assignedCount} students assigned successfully.`);
      setAssignTarget(null);
      setUnassignedStudents([]);
      setSelectedStudentIds([]);

      await loadBatches();
    } catch (err) {
      console.error(
        "Bulk student assignment error:",
        err.response?.data || err
      );

      setAssignError(
        err.response?.data?.message ||
          err.message ||
          "Failed to assign students. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  // Permanently Delete Batch
  const handleDeleteBatch = async () => {
    if (!deleteTarget?.id) return;

    try {
      setDeleting(true);
      setError("");

      await hrService.deleteBatch(deleteTarget.id);

      setBatches((prev) =>
        prev.filter((batch) => batch.id !== deleteTarget.id)
      );

      if (selectedBatch?.id === deleteTarget.id) {
        setSelectedBatch(null);
      }

      setDeleteTarget(null);

      await loadBatches();
    } catch (err) {
      console.error("Failed to delete batch:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete batch. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Internship Batches
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage batch cycles, capacity, and mentor assignments
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          + Create Batch
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mt-4 flex items-center justify-between rounded-md bg-green-50 p-3 text-sm text-green-700">
          <span className="flex items-center gap-2">
            <CheckCircle size={16} />
            {success}
          </span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="text-green-700 hover:text-green-900"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Batch Table */}
      <div className="mt-6 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="border-b border-slate-100">
              <tr className="text-xs font-medium uppercase text-slate-400">
                <th className="px-5 py-4">Batch ID</th>
                <th className="px-5 py-4">Internship Designation</th>
                <th className="px-5 py-4">Start Date</th>
                <th className="px-5 py-4">End Date</th>
                <th className="px-5 py-4">Mentor</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Loading batches...
                  </td>
                </tr>
              ) : (
                <>
                  {batches.map((batch) => (
                    <tr
                      key={batch.id}
                      className="text-sm text-slate-600 transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-slate-500">
                        BATCH-{String(batch.id).slice(0, 8).toUpperCase()}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                        {batch.designation || batch.name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {formatDate(batch.startDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {formatDate(batch.endDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {batch.mentor?.firstName
                          ? `${batch.mentor.firstName} ${batch.mentor.lastName || ""}`.trim()
                          : "Not assigned"}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            disabled={viewLoading || deleting}
                            onClick={() => handleViewBatch(batch)}
                            className="rounded-md px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                          >
                            {viewLoading ? "Loading..." : "View"}
                          </button>

                          <button
                            type="button"
                            disabled={studentsLoading || assigning || deleting}
                            onClick={() => handleOpenAssignModal(batch)}
                            className="flex items-center gap-1.5 rounded-md bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Users size={15} />
                            Assign Students
                          </button>

                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => setDeleteTarget(batch)}
                            className="flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {batches.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-slate-400"
                      >
                        No batches available.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Batch Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setIsCreateOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <CreateBatchForm
              onSubmit={handleCreate}
              onCancel={() => setIsCreateOpen(false)}
            />
          </div>
        </div>
      )}

      {/* View Batch Modal */}
      {selectedBatch && (
        <BatchModal
          batch={selectedBatch}
          onClose={() => setSelectedBatch(null)}
        />
      )}

      {/* Assign Students Modal */}
      {assignTarget && (
        <div
          className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4"
          onClick={handleCloseAssignModal}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Assign Students
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {assignTarget.designation || assignTarget.name}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Mentor:{" "}
                  {assignTarget.mentor?.firstName
                    ? `${assignTarget.mentor.firstName} ${assignTarget.mentor.lastName || ""}`.trim()
                    : "Not assigned"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseAssignModal}
                disabled={assigning}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5">
              {assignError && (
                <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
                  {assignError}
                </p>
              )}

              {studentsLoading ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Loading unassigned students...
                </div>
              ) : unassignedStudents.length === 0 ? (
                <div className="py-12 text-center">
                  <Users size={34} className="mx-auto text-slate-300" />
                  <p className="mt-3 font-medium text-slate-700">
                    No unassigned students available.
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    All students are already assigned to a batch.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-slate-600">
                      Available students:{" "}
                      <span className="font-semibold">
                        {unassignedStudents.length}
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      {selectedStudentIds.length === unassignedStudents.length
                        ? "Deselect All"
                        : "Select All"}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {unassignedStudents.map((student) => (
                      <label
                        key={student.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.includes(student.id)}
                          onChange={() => handleStudentSelection(student.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {student.firstName} {student.lastName || ""}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {student.email}
                          </p>
                          {(student.course || student.branch) && (
                            <p className="mt-1 text-xs text-slate-400">
                              {[student.course, student.branch].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-5">
              <p className="text-sm text-slate-500">
                Selected:{" "}
                <span className="font-semibold text-slate-800">
                  {selectedStudentIds.length}
                </span>
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCloseAssignModal}
                  disabled={assigning}
                  className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAssignStudents}
                  disabled={
                    assigning ||
                    studentsLoading ||
                    selectedStudentIds.length === 0
                  }
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Assign Selected"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                <AlertTriangle size={24} />
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              Delete Internship Batch?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Are you sure you want to permanently delete this batch? This
              action cannot be undone.
            </p>

            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-400">Batch ID</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-700">
                BATCH-
                {String(deleteTarget.id).slice(0, 8).toUpperCase()}
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Internship Designation
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {deleteTarget.designation || deleteTarget.name}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBatch}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={15} />
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Batches;
