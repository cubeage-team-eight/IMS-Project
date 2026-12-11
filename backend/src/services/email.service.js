import transporter from "../config/email.js";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export const sendStudentCredentials = async ({
  email,
  name,
  password,
}) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email configuration is missing");
  }

  await transporter.sendMail({
    from: `"IMS Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your IMS Student Account Credentials",
    html: `
      <h2>Welcome to IMS, ${name}!</h2>

      <p>Your student account has been successfully created or approved.</p>

      <h3>Your Login Credentials</h3>

      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${password}</p>

      <p>You can now log in to the Internship Management System.</p>

      <p>Please keep your login credentials secure.</p>

      <br />
      <p>Regards,<br />IMS Team</p>
    `,
  });
};

export const sendCollegeCoordinatorInvitation = async ({
  email,
  collegeName,
  rawToken,
  expiresAt,
}) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email configuration is missing");
  }

  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  if (!frontendUrl) {
    throw new Error("Frontend URL is not configured");
  }

  const safeCollegeName = String(collegeName).replace(/[\r\n]+/g, " ").trim();
  const invitationUrl = `${frontendUrl}/accept-college-invitation#token=${encodeURIComponent(rawToken)}`;
  const expiresAtText = new Date(expiresAt).toUTCString();

  const mailInfo = await transporter.sendMail({
    from: `"IMS Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `College Coordinator invitation for ${safeCollegeName}`,
    text: [
      "Hello,",
      "",
      `You have been invited to register as a College Coordinator for ${safeCollegeName}.`,
      `Accept the invitation: ${invitationUrl}`,
      `This invitation expires at ${expiresAtText}.`,
      "",
      "Regards,",
      "IMS Team",
    ].join("\n"),
    html: `
      <h2>College Coordinator invitation</h2>
      <p>Hello,</p>
      <p>You have been invited to register as a College Coordinator for
        <strong>${escapeHtml(safeCollegeName)}</strong>.</p>
      <p>
        <a href="${escapeHtml(invitationUrl)}">Accept your invitation</a>
      </p>
      <p>This invitation expires at ${escapeHtml(expiresAtText)}.</p>
      <p>Regards,<br />IMS Team</p>
    `,
  });
  console.log("College Coordinator invitation email result:", {
    messageId: mailInfo.messageId,
    acceptedCount: mailInfo.accepted?.length ?? 0,
    rejectedCount: mailInfo.rejected?.length ?? 0,
    response: mailInfo.response,
  });
};
