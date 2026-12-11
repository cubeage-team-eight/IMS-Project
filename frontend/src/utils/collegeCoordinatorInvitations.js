const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateCoordinatorEmails = (emails) => {
  const seenEmails = new Set();

  return emails.map((email) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      return "Email address is required.";
    }

    if (normalizedEmail.length > 150) {
      return "Email address must not exceed 150 characters.";
    }

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return "Enter a valid email address.";
    }

    if (seenEmails.has(normalizedEmail)) {
      return "This email address has already been added.";
    }

    seenEmails.add(normalizedEmail);
    return "";
  });
};

export const createCoordinatorInvitationResults = (emails, results) => {
  const resultsByEmail = new Map(
    results
      .filter((result) => typeof result?.email === "string")
      .map((result) => [result.email.trim().toLowerCase(), result])
  );

  return emails.map((email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const result = resultsByEmail.get(normalizedEmail);

    if (!result) {
      return {
        email: email.trim(),
        status: "failed",
        message: "No invitation result was returned for this email.",
      };
    }

    return {
      email: result.email,
      status: typeof result.status === "string" ? result.status : "failed",
      message:
        typeof result.message === "string"
          ? result.message
          : "The invitation could not be processed.",
    };
  });
};

export const createFailedCoordinatorInvitationResults = (emails, message) =>
  emails.map((email) => ({
    email: email.trim(),
    status: "failed",
    message,
  }));
