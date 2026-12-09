import React, { useEffect, useState } from "react";
import { hrService } from "../../services/hr.service";

const getPayload = (response) => response?.data ?? response ?? [];

const formatDate = (date) => {
  if (!date) return "";
  return String(date).slice(0, 10);
};

function AttendanceOverview() {
  const [batches, setBatches] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [openBatchId, setOpenBatchId] = useState(null);
  const [sheetLinks, setSheetLinks] = useState({});
  const [sheetLoadingId, setSheetLoadingId] = useState(null);

  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [holidayBatchId, setHolidayBatchId] = useState("");
  const [editingHolidayId, setEditingHolidayId] = useState(null);
  const [savingHoliday, setSavingHoliday] = useState(false);
  const [holidayError, setHolidayError] = useState("");

  const loadPageData = async () => {
    setLoading(true);
    setPageError("");

    try {
      const [batchResponse, holidayResponse] = await Promise.all([
        hrService.getAllBatches(),
        hrService.getAllHolidays(),
      ]);

      const batchData = getPayload(batchResponse);
      const holidayData = getPayload(holidayResponse);

      setBatches(Array.isArray(batchData) ? batchData : []);
      setHolidays(Array.isArray(holidayData) ? holidayData : []);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load attendance data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const handleOpenSheets = async (batchId) => {
    if (openBatchId === batchId) {
      setOpenBatchId(null);
      return;
    }

    setOpenBatchId(batchId);

    if (sheetLinks[batchId]) return;

    setSheetLoadingId(batchId);

    try {
      const response = await hrService.getBatchAttendanceSheetLinks(batchId);
      const data = getPayload(response);
      setSheetLinks((previous) => ({
        ...previous,
        [batchId]: data,
      }));
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
          "Unable to load Google Sheets links for this batch."
      );
    } finally {
      setSheetLoadingId(null);
    }
  };

  const resetHolidayForm = () => {
    setHolidayName("");
    setHolidayDate("");
    setHolidayBatchId("");
    setEditingHolidayId(null);
    setHolidayError("");
  };

  const handleEditHoliday = (holiday) => {
    setEditingHolidayId(holiday.id);
    setHolidayName(holiday.name || "");
    setHolidayDate(formatDate(holiday.date));
    setHolidayBatchId(holiday.batchId || "");
    setHolidayError("");
    document
      .getElementById("holiday-management")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSaveHoliday = async (event) => {
    event.preventDefault();
    setHolidayError("");

    if (!holidayName.trim() || !holidayDate) {
      setHolidayError("Holiday name and date are required.");
      return;
    }

    const payload = {
      name: holidayName.trim(),
      date: holidayDate,
      batchId: holidayBatchId || null,
    };

    setSavingHoliday(true);

    try {
      if (editingHolidayId) {
        await hrService.updateHoliday(editingHolidayId, payload);
      } else {
        await hrService.createHoliday(payload);
      }

      resetHolidayForm();
      await loadPageData();
      setSheetLinks({});
    } catch (error) {
      setHolidayError(
        error.response?.data?.message || "Unable to save holiday."
      );
    } finally {
      setSavingHoliday(false);
    }
  };

  const handleDeleteHoliday = async (holiday) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the holiday "${holiday.name}"?`
    );

    if (!confirmed) return;

    setHolidayError("");

    try {
      await hrService.deleteHoliday(holiday.id);
      if (editingHolidayId === holiday.id) resetHolidayForm();
      await loadPageData();
      setSheetLinks({});
    } catch (error) {
      setHolidayError(
        error.response?.data?.message || "Unable to delete holiday."
      );
    }
  };

  return (
    <div className="min-h-screen space-y-6 p-3 sm:p-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">
          Attendance Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage batch-wise attendance sheets and holidays here.
        </p>
      </div>

      {pageError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-800">
            Batch Attendance Sheets
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a batch to open its raw attendance records or monthly register.
          </p>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading attendance data...
          </p>
        ) : batches.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No batches are available.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {batches.map((batch) => {
              const links = sheetLinks[batch.id];

              return (
                <div key={batch.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-slate-800">
                        {batch.name || batch.batchName || "Unnamed Batch"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenSheets(batch.id)}
                      className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
                    >
                      {openBatchId === batch.id ? "Close Sheets" : "Open Sheets"}
                    </button>
                  </div>

                  {openBatchId === batch.id && (
                    <div className="mt-4 rounded-lg bg-slate-50 p-4">
                      {sheetLoadingId === batch.id ? (
                        <p className="text-sm text-slate-500">
                          Loading Google Sheets links...
                        </p>
                      ) : links ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-lg border border-slate-200 bg-white p-4">
                            <h3 className="font-medium text-slate-800">
                              Raw Attendance Records
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              QR attendance entries with date, time, status, and photo links.
                            </p>
                            {links.raw?.url ? (
                              <a
                                href={links.raw.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex text-sm font-medium text-blue-600 hover:underline"
                              >
                                Open Raw Records
                              </a>
                            ) : (
                              <p className="mt-3 text-xs text-amber-700">
                                Raw attendance sheet is not available yet.
                              </p>
                            )}
                          </div>

                          <div className="rounded-lg border border-slate-200 bg-white p-4">
                            <h3 className="font-medium text-slate-800">
                              Monthly Attendance Register
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              Monthly M/E attendance register for the current month.
                            </p>
                            {links.monthly?.url ? (
                              <a
                                href={links.monthly.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex text-sm font-medium text-blue-600 hover:underline"
                              >
                                Open Monthly Register
                              </a>
                            ) : (
                              <p className="mt-3 text-xs text-amber-700">
                                Monthly attendance register has not been generated yet.
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-red-600">
                          Unable to fetch sheet links. Please click Open Sheets again.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section
        id="holiday-management"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-800">
            Holiday Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Set a holiday for all batches or for a specific batch.
          </p>
        </div>

        <form onSubmit={handleSaveHoliday} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Holiday Name
            </label>
            <input
              type="text"
              value={holidayName}
              onChange={(event) => setHolidayName(event.target.value)}
              placeholder="e.g. Republic Day"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Holiday Date
            </label>
            <input
              type="date"
              value={holidayDate}
              onChange={(event) => setHolidayDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Apply To
            </label>
            <select
              value={holidayBatchId}
              onChange={(event) => setHolidayBatchId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Batches (Global Holiday)</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name || batch.batchName || "Unnamed Batch"}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <button
              type="submit"
              disabled={savingHoliday}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingHoliday
                ? "Saving..."
                : editingHolidayId
                  ? "Update Holiday"
                  : "Add Holiday"}
            </button>

            {editingHolidayId && (
              <button
                type="button"
                onClick={resetHolidayForm}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {holidayError && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {holidayError}
          </p>
        )}

        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Existing Holidays
          </h3>

          {holidays.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
              No holidays have been added yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {holidays.map((holiday) => (
                <div
                  key={holiday.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {holiday.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(holiday.date)} ·{" "}
                      {holiday.batch?.name ||
                        (holiday.batchId ? "Selected Batch" : "All Batches")}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditHoliday(holiday)}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHoliday(holiday)}
                      className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AttendanceOverview;
