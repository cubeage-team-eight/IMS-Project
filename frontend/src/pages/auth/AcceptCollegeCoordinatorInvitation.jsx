import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthBrandingPanel from "../../components/common/AuthBrandingPanel";
import AuthInput from "../../components/common/AuthInput";
import AuthSubmitButton from "../../components/common/AuthSubmitButton";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  UserIcon,
} from "../../components/common/Icons";
import { collegeCoordinatorInvitationService } from "../../services/collegeCoordinatorInvitation.service";
import { roleConfig } from "../../utils/constants";
import {
  createInvitationAcceptancePayload,
  getInvitationTokenFromHash,
  validateCollegeCoordinatorRegistration,
} from "../../utils/collegeCoordinatorRegistration";

const initialFormData = {
  firstName: "",
  lastName: "",
  phone: "",
  designation: "",
  password: "",
  confirmPassword: "",
};

const loginPath = "/login/college-coordinator";

const getRequestErrorMessage = (error, fallbackMessage) => {
  const responseMessage = error.response?.data?.message;

  if (responseMessage) {
    const validationErrors = error.response?.data?.errors;
    return Array.isArray(validationErrors) && validationErrors.length > 0
      ? `${responseMessage}: ${validationErrors.join(" ")}`
      : responseMessage;
  }

  return error.response
    ? fallbackMessage
    : "Unable to connect to the server. Check your connection and try again.";
};

function AcceptCollegeCoordinatorInvitation() {
  const token = getInvitationTokenFromHash(window.location.hash);
  const [verificationStatus, setVerificationStatus] = useState(
    token ? "loading" : "failed"
  );
  const [verificationMessage, setVerificationMessage] = useState(
    token
      ? ""
      : "This invitation link is missing a token. Please use the full link from your invitation email."
  );
  const [invitation, setInvitation] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    collegeCoordinatorInvitationService
      .verifyInvitation(token, { signal: controller.signal })
      .then((response) => {
        if (!active) {
          return;
        }

        if (
          response?.success !== true ||
          typeof response.data?.email !== "string" ||
          typeof response.data?.collegeName !== "string"
        ) {
          setVerificationStatus("failed");
          setVerificationMessage(
            response?.message || "The invitation could not be verified."
          );
          return;
        }

        setInvitation({
          email: response.data.email,
          collegeName: response.data.collegeName,
        });
        setVerificationStatus("verified");
      })
      .catch((error) => {
        if (!active || error.name === "CanceledError") {
          return;
        }

        setVerificationStatus("failed");
        setVerificationMessage(
          getRequestErrorMessage(
            error,
            "The invitation could not be verified. Please try again later."
          )
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: "" }));
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting || !token || !invitation) {
      return;
    }

    const errors = validateCollegeCoordinatorRegistration(formData);
    setFieldErrors(errors);
    setSubmitError("");

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response =
        await collegeCoordinatorInvitationService.acceptInvitation(
          createInvitationAcceptancePayload(token, formData)
        );

      if (response?.success !== true) {
        setSubmitError(
          response?.message ||
            "Registration could not be completed. Please try again."
        );
        return;
      }

      setSuccessMessage(
        response.message ||
          "Your College Coordinator account has been created successfully."
      );
    } catch (error) {
      setSubmitError(
        getRequestErrorMessage(
          error,
          "Registration could not be completed. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const eyeToggle = (show, setShow) => (
    <button
      type="button"
      onClick={() => setShow(!show)}
      aria-label={show ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
    >
      {show ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );

  const currentRole = roleConfig["college-coordinator"];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#0a0e1a] relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.12]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #ffffff 1px, transparent 1px)",
          backgroundSize: "57px 53px",
        }}
      />

      <div className="relative z-10 w-full max-w-[1050px] grid grid-cols-1 lg:grid-cols-5 rounded-2xl overflow-hidden border border-white/[0.06] shadow-2xl shadow-black/60">
        <AuthBrandingPanel
          currentRole={currentRole}
          heading="Join as"
          subHeading="College Coordinator"
          description="Complete your invitation to access your college coordinator account."
          dotIndex={0}
        />

        <main className="lg:col-span-3 bg-[#080e1e]/90 backdrop-blur-xl p-8 lg:p-10">
          <div className="mb-7">
            <p className="text-[#f59e0b] text-xs font-semibold tracking-[0.2em] uppercase mb-2">
              Invitation registration
            </p>
            <h2 className="text-2xl font-bold text-white">
              Create your account
            </h2>
          </div>

          {verificationStatus === "loading" && (
            <p className="text-sm text-gray-300" role="status">
              Verifying your invitation...
            </p>
          )}

          {verificationStatus === "failed" && (
            <div
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
              role="alert"
            >
              {verificationMessage}
            </div>
          )}

          {verificationStatus === "verified" && !successMessage && invitation && (
            <>
              <section
                className="mb-6 grid gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 sm:grid-cols-2"
                aria-label="Invitation details"
              >
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                    Invited email
                  </p>
                  <p className="break-all text-sm text-white">{invitation.email}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                    College
                  </p>
                  <p className="text-sm text-white">{invitation.collegeName}</p>
                </div>
              </section>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {submitError && (
                  <p
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                    role="alert"
                  >
                    {submitError}
                  </p>
                )}

                {fieldErrors.general && (
                  <p className="text-red-400 text-xs" role="alert">
                    {fieldErrors.general}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <AuthInput
                    id="coordinator-firstName"
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Enter your first name"
                    maxLength={50}
                    icon={<UserIcon />}
                    error={fieldErrors.firstName}
                  />
                  <AuthInput
                    id="coordinator-lastName"
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Enter your last name"
                    maxLength={50}
                    icon={<UserIcon />}
                    error={fieldErrors.lastName}
                  />
                </div>

                <AuthInput
                  id="coordinator-phone"
                  label="Phone Number"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit phone number"
                  maxLength={10}
                  icon={<PhoneIcon />}
                  error={fieldErrors.phone}
                />

                <AuthInput
                  id="coordinator-designation"
                  label="Designation"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="Enter your designation"
                  maxLength={100}
                  icon={<ShieldIcon />}
                  error={fieldErrors.designation}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <AuthInput
                    id="coordinator-password"
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="6-100 characters"
                    maxLength={100}
                    icon={<LockIcon />}
                    error={fieldErrors.password}
                    rightButton={eyeToggle(showPassword, setShowPassword)}
                  />
                  <AuthInput
                    id="coordinator-confirmPassword"
                    label="Confirm Password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    maxLength={100}
                    icon={<ShieldIcon />}
                    error={fieldErrors.confirmPassword}
                    rightButton={eyeToggle(
                      showConfirmPassword,
                      setShowConfirmPassword
                    )}
                  />
                </div>

                <AuthSubmitButton
                  id="coordinator-registration-submit"
                  label="Complete Registration"
                  isSubmitting={isSubmitting}
                />
              </form>
            </>
          )}

          {successMessage && (
            <section
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5"
              role="status"
            >
              <p className="text-sm text-emerald-200">{successMessage}</p>
              <Link
                to={loginPath}
                className="mt-4 inline-block font-semibold text-[#f59e0b] transition-colors hover:text-[#e67e22] hover:underline underline-offset-4"
              >
                Continue to College Coordinator login
              </Link>
            </section>
          )}

          <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
            <MailIcon />
            <span>Invitation email: registration is tied to this address.</span>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AcceptCollegeCoordinatorInvitation;
