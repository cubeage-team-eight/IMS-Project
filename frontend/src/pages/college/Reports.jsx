
import React, { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { downloadReport } from "../../services/report.service";

const Reports = () => {
  const [loading, setLoading] = useState({});
  const [message, setMessage] = useState("");

  const reports = [
    {
      id: 1,
      key: "attendance",
      title: "Attendance Report",
      description: "Student-wise daily attendance for current semester",
      date: "30 Jul 2025",
    },
    {
      id: 2,
      key: "studentProgress",
      title: "Student Progress Report",
      description: "Individual progress and performance metrics",
      date: "29 Jul 2025",
    },
    {
      id: 3,
      key: "internshipCompletion",
      title: "Internship Completion Report",
      description: "Summary of completed and ongoing internships",
      date: "28 Jul 2025",
    },
    {
      id: 4,
      key: "collegeSummary",
      title: "College Summary Report",
      description: "High-level batch and outcome overview",
      date: "25 Jul 2025",
    },
  ];

  const handleDownload = async (report, format) => {
    const loadingKey = `${report.key}-${format}`;

    setLoading((prev) => ({
      ...prev,
      [report.key]: format,
    }));
    setMessage("");

    try {
      await downloadReport("coordinator", report.key, format);
      setMessage(`${report.title} downloaded successfully.`);
    } catch (error) {
      setMessage(error.message || "Report download failed.");
    } finally {
      setLoading((prev) => ({
        ...prev,
        [report.key]: null,
      }));
    }
  };

  return (
    <div className="min-h-[calc(100vh-84px)] bg-[#f1f5f9] p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-xl sm:text-2xl font-semibold text-[#071627]">
          Available Reports
        </h1>

        <p className="mt-1 text-sm sm:text-base text-[#8b9ab0]">
          Download reports for your college's internship program
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-white border border-[#dce3eb] rounded-2xl p-6 min-h-[152px] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-[#8b9ab0]" />
                <h2 className="text-base sm:text-lg font-semibold text-[#071627]">
                  {report.title}
                </h2>
              </div>

              <p className="text-[#8b9ab0] text-sm sm:text-[15px] mt-1">
                {report.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-6">
              <p className="text-[#c0cad6] font-mono text-[14px]">
                Updated {report.date}
              </p>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={Boolean(loading[report.key])}
                  onClick={() => handleDownload(report, "excel")}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#d5f7e9] hover:bg-[#c4f1df] text-[#008c68] rounded-md text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading[report.key] === "excel" ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Download size={15} />
                  )}
                  {loading[report.key] === "excel"
                    ? "Downloading..."
                    : "Excel"}
                </button>

                <button
                  type="button"
                  disabled={Boolean(loading[report.key])}
                  onClick={() => handleDownload(report, "pdf")}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#edf3fc] hover:bg-[#e4ecf9] text-[#2563eb] rounded-md text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading[report.key] === "pdf" ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Download size={15} />
                  )}
                  {loading[report.key] === "pdf"
                    ? "Downloading..."
                    : "PDF"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;
