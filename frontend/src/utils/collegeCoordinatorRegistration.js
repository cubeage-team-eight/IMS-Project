export const getInvitationTokenFromHash = (hash) => {
  if (typeof hash !== "string" || !hash.startsWith("#")) {
    return "";
  }

  return new URLSearchParams(hash.slice(1)).get("token")?.trim() || "";
};

export const validateCollegeCoordinatorRegistration = (formData) => {
  const errors = {};
  const firstName = formData.firstName.trim();
  const lastName = formData.lastName.trim();
  const phone = formData.phone.trim();
  const designation = formData.designation.trim();

  if (Array.from(firstName).length < 2) {
    errors.firstName = "First name must contain at least 2 characters.";
  } else if (Array.from(firstName).length > 50) {
    errors.firstName = "First name must not exceed 50 characters.";
  }

  if (Array.from(lastName).length < 2) {
    errors.lastName = "Last name must contain at least 2 characters.";
  } else if (Array.from(lastName).length > 50) {
    errors.lastName = "Last name must not exceed 50 characters.";
  }

  if (!/^[0-9]{10}$/.test(phone)) {
    errors.phone = "Phone number must contain exactly 10 digits.";
  }

  if (!designation) {
    errors.designation = "Designation is required.";
  } else if (Array.from(designation).length > 100) {
    errors.designation = "Designation must not exceed 100 characters.";
  }

  if (formData.password.length < 6) {
    errors.password = "Password must contain at least 6 characters.";
  } else if (formData.password.length > 100) {
    errors.password = "Password must not exceed 100 characters.";
  }

  if (!formData.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (
    firstName &&
    lastName &&
    Array.from(`${firstName} ${lastName}`).length > 100
  ) {
    errors.firstName =
      "First name and last name combined must not exceed 100 characters.";
  }

  return errors;
};

export const createInvitationAcceptancePayload = (token, formData) => ({
  token,
  firstName: formData.firstName,
  lastName: formData.lastName,
  phone: formData.phone,
  designation: formData.designation,
  password: formData.password,
  confirmPassword: formData.confirmPassword,
});
