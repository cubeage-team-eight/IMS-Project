
import React, { useEffect, useState } from "react";
import feedbackService from "../../services/feedback.service";

const initialForm = {
  mentorCommunication: "Yes",
  mentorGuidance: "Yes",
  mentorAvailability: "Yes",
  mentorTechnicalSupport: "Yes",
  mentorExperience: "",
  mentorSuggestions: "",
  companyEnvironment: "Positive",
  companyLearning: "Yes",
  companyTaskAllocation: "Relevant",
  companyCollaboration: "Good",
  companyExperience: "",
  companySuggestions: "",
};

const RadioOptions = ({ label, name, value, options, onChange }) => (
  <div className="border-b border-slate-100 py-5 last:border-0">
    <p className="mb-4 text-sm font-semibold text-slate-700">{label}</p>

    <div className="flex flex-wrap gap-x-6 gap-y-3">
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={onChange}
            className="h-[18px] w-[18px] cursor-pointer accent-violet-600"
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  </div>
);

const FeedbackCard = ({
  type,
  title,
  subtitle,
  icon,
  fields,
  form,
  onChange,
}) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div
      className={`flex items-center gap-4 border-b border-slate-100 px-7 py-6 ${
        type === "mentor" ? "bg-violet-50/70" : "bg-sky-50/70"
      }`}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
          type === "mentor"
            ? "bg-violet-100 text-violet-700"
            : "bg-sky-100 text-sky-700"
        }`}
      >
        {icon}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>

    <div className="px-7 py-3">
      {fields.map((field) => (
        <RadioOptions
          key={field.name}
          {...field}
          value={form[field.name]}
          onChange={(event) => onChange(field.name, event.target.value)}
        />
      ))}

      <div className="py-5">
        <label className="mb-3 block text-sm font-semibold text-slate-700">
          Overall Experience
        </label>

        <textarea
          rows={3}
          value={
            form[type === "mentor" ? "mentorExperience" : "companyExperience"]
          }
          onChange={(event) =>
            onChange(
              type === "mentor" ? "mentorExperience" : "companyExperience",
              event.target.value
            )
          }
          placeholder="Share your overall experience..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
        />
      </div>

      <div className="pb-5">
        <label className="mb-3 block text-sm font-semibold text-slate-700">
          Suggestions for Improvement
        </label>

        <textarea
          rows={3}
          value={
            form[type === "mentor" ? "mentorSuggestions" : "companySuggestions"]
          }
          onChange={(event) =>
            onChange(
              type === "mentor" ? "mentorSuggestions" : "companySuggestions",
              event.target.value
            )
          }
          placeholder="What could be improved?"
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
        />
      </div>
    </div>
  </div>
);

const FeedbackForm = () => {
  const [batch, setBatch] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAssignedBatch = async () => {
      try {
        const response = await feedbackService.getMyInternships();

        const batches = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];

        if (batches.length > 1) {
          setError(
            "Multiple batch assignments were found. Please contact HR."
          );
          return;
        }

        setBatch(batches[0] || null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your assigned batch details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAssignedBatch();
  }, []);

  const handleChange = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClear = () => {
    setForm(initialForm);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!batch) {
      setError("No assigned internship batch found.");
      return;
    }

    if (!batch.mentor) {
      setError(
        "No mentor is assigned to your batch. Please contact HR before submitting feedback."
      );
      return;
    }

    if (batch.hasSubmittedFeedback) {
      setError("You have already submitted feedback for this batch.");
      return;
    }

    try {
      setSubmitting(true);

      // Backend identifies the student's assigned batch automatically.
      await feedbackService.submitFeedback(form);

      setMessage("Your feedback has been submitted successfully!");
      setForm(initialForm);

      setBatch((previous) => ({
        ...previous,
        hasSubmittedFeedback: true,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while submitting feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mentorFields = [
    {
      label: "Communication Effectiveness",
      name: "mentorCommunication",
      options: ["Yes", "Sometimes", "No"],
    },
    {
      label: "Proper Guidance",
      name: "mentorGuidance",
      options: ["Yes", "Sometimes", "No"],
    },
    {
      label: "Mentor Availability",
      name: "mentorAvailability",
      options: ["Yes", "Sometimes", "No"],
    },
    {
      label: "Technical Support",
      name: "mentorTechnicalSupport",
      options: ["Yes", "Sometimes", "No"],
    },
  ];

  const companyFields = [
    {
      label: "Work Environment",
      name: "companyEnvironment",
      options: ["Positive", "Average", "Needs Improvement"],
    },
    {
      label: "Learning Opportunities",
      name: "companyLearning",
      options: ["Yes", "Limited", "No"],
    },
    {
      label: "Task Allocation",
      name: "companyTaskAllocation",
      options: ["Relevant", "Partially Relevant", "Not Relevant"],
    },
    {
      label: "Team Collaboration",
      name: "companyCollaboration",
      options: ["Good", "Average", "Needs Improvement"],
    },
  ];

  const mentorName = batch?.mentor
    ? `${batch.mentor.firstName || ""} ${batch.mentor.lastName || ""}`.trim()
    : "";

  const canSubmit =
    Boolean(batch) &&
    Boolean(batch.mentor) &&
    !batch.hasSubmittedFeedback &&
    !submitting;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          Submit Feedback
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Share your internship experience and help us make the program better.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading your assigned internship details...
        </div>
      ) : !batch ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          No internship batch is currently assigned to your account. Please
          contact HR/Admin to check your batch assignment.
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-700">
              Your Internship Details
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Assigned Batch
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {batch.name || batch.designation || "Internship Batch"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Assigned Mentor
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {mentorName || "No mentor assigned"}
                </p>
              </div>
            </div>
          </div>

          {batch.hasSubmittedFeedback ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-sm text-green-800">
              You have already submitted your feedback for this internship
              batch. Thank you for sharing your experience!
            </div>
          ) : !batch.mentor ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
              A mentor has not yet been assigned to your batch. Mentor feedback
              cannot be submitted until HR assigns a mentor.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <FeedbackCard
                  type="mentor"
                  title="Mentor Feedback"
                  subtitle="Share your experience with your assigned mentor."
                  icon={<span className="text-xl">👨‍🏫</span>}
                  fields={mentorFields}
                  form={form}
                  onChange={handleChange}
                />

                <FeedbackCard
                  type="company"
                  title="Company Feedback"
                  subtitle="Share your experience with the company."
                  icon={<span className="text-xl">🏢</span>}
                  fields={companyFields}
                  form={form}
                  onChange={handleChange}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {message && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  {message}
                </div>
              )}

              <div className="flex flex-col justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:flex-none"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="flex-1 rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                >
                  {submitting ? "Submitting..." : "Submit Feedback"}
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {error && !loading && !batch && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
    </div>
  );
};

export default FeedbackForm;
