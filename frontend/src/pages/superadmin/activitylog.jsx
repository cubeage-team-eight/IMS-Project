import React, { useEffect, useState } from "react";
import { superAdminService } from "../../services/superadmin.service";

/* ================================================================= */
/*                             PAGE                                  */
/* ================================================================= */

const ActivityLog = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await superAdminService.getActivityLogs();

        if (response.success) {
          setActivities(response.data || []);
        } else {
          setError("Failed to load activity logs");
        }
      } catch (err) {
        console.error("Activity Log Fetch Error:", err);
        setError("Unable to fetch activity logs");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="font-['Plus_Jakarta_Sans',sans-serif] text-slate-900">
      <main className="p-4 sm:p-6 lg:p-7">
        <div className="mb-6">
          <h2 className="text-[26px] font-bold leading-tight">
            Activity Log
          </h2>
          <p className="mt-1 text-[15px] text-slate-400">
            Complete audit trail of all system actions
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-400">
            Loading activities...
          </p>
        ) : error ? (
          <p className="py-8 text-center text-red-500">{error}</p>
        ) : activities.length === 0 ? (
          <p className="py-8 text-center text-slate-400">
            No activities found.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {activities.map((item) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

/* ================================================================= */
/*                          ACTIVITY ROW                             */
/* ================================================================= */

const ActivityRow = ({ item }) => {
  const actor = item.user?.name || "System";
  const description = item.description || item.action || "Performed an action";
  const target = item.targetName || "";
  const time = item.createdAt
    ? new Date(item.createdAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";

  return (
    <div className="flex flex-col gap-3 px-5 py-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF6E7] text-[13px] font-medium text-slate-600">
        {actor.charAt(0).toUpperCase()}
      </div>

      <p className="flex-1 text-[15px] leading-relaxed text-slate-600">
        <span className="font-bold text-slate-900">{actor}</span>{" "}
        {description}{" "}
        {target && (
          <span className="font-bold text-[#F5A623]">{target}</span>
        )}
      </p>

      <div className="flex shrink-0 items-center gap-4 pl-[52px] sm:pl-0">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-['JetBrains_Mono',monospace] text-[11px] font-medium text-slate-500">
          {item.type}
        </span>

        <span className="w-auto text-right font-['JetBrains_Mono',monospace] text-[13px] text-slate-400">
          {time}
        </span>
      </div>
    </div>
  );
};
/* ================================================================= */
/*                            SIDEBAR                                */
/* ================================================================= */



/* ================================================================= */
/*                             TOPBAR                                */
/* ================================================================= */



export default ActivityLog;
