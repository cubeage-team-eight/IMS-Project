// const studentNames = ["Aditi Verma", "Sneha Joshi", "Rahul Das", "Meera Pillai"];

// const recommendations = [
//   "Highly Recommended",
//   "Recommended",
//   "Not Recommended",
// ];

// const FeedbackForm = () => {
//   return (
//     <div className="space-y-6">

//       {/* ================= HEADER ================= */}
//       <div>
//         <h1 className="text-2xl font-bold text-slate-900">
//           Submit Intern Feedback
//         </h1>
//         <p className="text-slate-400 text-sm mt-1">
//           Provide final performance feedback and recommendations
//         </p>
//       </div>


//       {/* ================= FORM CARD ================= */}
//       <div className="bg-white rounded-2xl border border-slate-200 p-6">

//         {/* SELECTS */}
//         <div className="grid grid-cols-2 gap-10">

//           <Field label="Select Student">
//             <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-orange-400">
//               {studentNames.map((name) => (
//                 <option key={name}>{name}</option>
//               ))}
//             </select>
//           </Field>

//           <Field label="Recommendation">
//             <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-orange-400">
//               {recommendations.map((option) => (
//                 <option key={option}>{option}</option>
//               ))}
//             </select>
//           </Field>

//         </div>


//         {/* PERFORMANCE SUMMARY */}
//         <div className="mt-6">
//           <Field label="Performance Summary">
//             <textarea
//               rows={5}
//               placeholder="Describe the intern's overall performance, strengths, and areas for improvement..."
//               className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none focus:border-orange-400 resize-none"
//             />
//           </Field>
//         </div>


//         {/* TECHNICAL PROFICIENCY */}
//         <div className="mt-6">
//           <Field label="Technical Proficiency">
//             <textarea
//               rows={2}
//               placeholder="Rate and comment on technical skills demonstrated..."
//               className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none focus:border-orange-400 resize-none"
//             />
//           </Field>
//         </div>


//         {/* SUBMIT */}
//         <button className="w-full mt-8 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-4 rounded-lg transition-colors">
//           Submit Feedback
//         </button>

//       </div>

//     </div>
//   );
// };


// /* ================= COMPONENTS ================= */

// const Field = ({ label, children }) => (
//   <div>

//     <label className="block font-mono text-xs tracking-[0.1em] text-slate-400 uppercase mb-2">
//       {label}
//     </label>

//     {children}

//   </div>
// );

// export default FeedbackForm;

import { useEffect, useState } from "react";
import { mentorService } from "../../services/mentor.service";

const recommendations = [
  "Highly Recommended",
  "Recommended",
  "Not Recommended",
];

const FeedbackForm = () => {
  const [students, setStudents] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [recommendation, setRecommendation] = useState(recommendations[0]);
  const [summary, setSummary] = useState("");
  const [technicalNotes, setTechnicalNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, evaluationsRes] = await Promise.all([
          mentorService.getMyStudents(),
          mentorService.getMyEvaluations(),
        ]);

        const studentList = studentsRes.data || [];
        const evaluationList = evaluationsRes.data || [];

        setStudents(studentList);
        setEvaluations(evaluationList);

        if (studentList.length > 0) {
          setSelectedStudentId(studentList[0].id);
        }
      } catch (err) {
        console.error("Load feedback data error:", err);
        setError("Failed to load students and evaluations");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Get the latest existing evaluation for the selected student
  const selectedEvaluation = evaluations.find(
    (evaluation) => evaluation.studentId === selectedStudentId
  );

  const handleSubmit = async () => {
    setError("");
    setSuccessMsg("");

    if (!selectedStudentId) {
      setError("Please select a student");
      return;
    }

    if (!selectedEvaluation) {
      setError(
        "Please complete Performance Evaluation before submitting final feedback."
      );
      return;
    }

    if (!summary.trim() || !technicalNotes.trim()) {
      setError(
        "Please enter both Performance Summary and Technical Proficiency."
      );
      return;
    }

    setSubmitting(true);

    try {
      await mentorService.submitEvaluationFeedback(
        selectedEvaluation.id,
        {
          recommendation,
          performanceSummary: summary.trim(),
          technicalProficiency: technicalNotes.trim(),
        }
      );

      setSuccessMsg("Final feedback submitted successfully!");
      setSummary("");
      setTechnicalNotes("");
    } catch (err) {
      console.error("Submit feedback error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to submit feedback"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-slate-500">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Submit Intern Feedback
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Provide final performance feedback and recommendations
        </p>
      </div>

      {/* FORM CARD */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}

        {successMsg && (
          <p className="text-emerald-600 text-sm mb-4">
            {successMsg}
          </p>
        )}

        {/* STUDENT AND RECOMMENDATION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          <Field label="Select Student">
            <select
              value={selectedStudentId}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                setError("");
                setSuccessMsg("");
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-orange-400"
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName || ""}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Recommendation">
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-orange-400"
            >
              {recommendations.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {/* EVALUATION STATUS */}
        <div className="mt-5">
          {selectedEvaluation ? (
            <p className="text-sm text-emerald-600">
              Performance evaluation found. You can submit final feedback.
            </p>
          ) : (
            <p className="text-sm text-amber-600">
              No performance evaluation found for this student. Please
              complete Performance Evaluation first.
            </p>
          )}
        </div>

        {/* PERFORMANCE SUMMARY */}
        <div className="mt-6">
          <Field label="Performance Summary">
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the intern's overall performance, strengths, and areas for improvement..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none focus:border-orange-400 resize-none"
            />
          </Field>
        </div>

        {/* TECHNICAL PROFICIENCY */}
        <div className="mt-6">
          <Field label="Technical Proficiency">
            <textarea
              rows={3}
              value={technicalNotes}
              onChange={(e) => setTechnicalNotes(e.target.value)}
              placeholder="Describe the intern's technical knowledge and skills..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none focus:border-orange-400 resize-none"
            />
          </Field>
        </div>

        {/* SUBMIT */}
        <button
          onClick={handleSubmit}
          disabled={submitting || students.length === 0}
          className="w-full mt-8 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-4 rounded-lg transition-colors disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </div>
    </div>
  );
};

/* FIELD COMPONENT */

const Field = ({ label, children }) => (
  <div>
    <label className="block font-mono text-xs tracking-[0.1em] text-slate-400 uppercase mb-2">
      {label}
    </label>
    {children}
  </div>
);

export default FeedbackForm;
