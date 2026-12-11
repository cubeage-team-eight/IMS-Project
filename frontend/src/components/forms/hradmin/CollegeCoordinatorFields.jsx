import { Plus, X } from "lucide-react";

const inputClasses =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition";

function CollegeCoordinatorFields({
  emails,
  emailErrors,
  onChange,
  disabled,
}) {
  const updateEmail = (index, value) => {
    onChange(emails.map((email, emailIndex) =>
      emailIndex === index ? value : email
    ));
  };

  const removeEmail = (index) => {
    onChange(emails.filter((_, emailIndex) => emailIndex !== index));
  };

  return (
    <section className="mt-6 border-t border-slate-100 pt-5">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-700">
          College Coordinator invitations
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Optional. Add one or more email addresses to invite after the college
          is created.
        </p>
      </div>

      <div className="space-y-3">
        {emails.map((email, index) => (
          <div key={index}>
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`coordinator-email-${index}`}>
                Coordinator email {index + 1}
              </label>
              <input
                id={`coordinator-email-${index}`}
                type="email"
                autoComplete="email"
                maxLength={150}
                value={email}
                onChange={(event) => updateEmail(index, event.target.value)}
                placeholder="coordinator@example.com"
                disabled={disabled}
                aria-invalid={Boolean(emailErrors[index])}
                className={`${inputClasses} ${
                  emailErrors[index] ? "border-red-400" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => removeEmail(index)}
                disabled={disabled}
                aria-label={`Remove coordinator email ${index + 1}`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
            {emailErrors[index] && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {emailErrors[index]}
              </p>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange([...emails, ""])}
        disabled={disabled}
        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={16} />
        Add coordinator email
      </button>
    </section>
  );
}

export default CollegeCoordinatorFields;
