import { Op } from "sequelize";
import {
  College,
  CollegeCoordinatorInvitation,
  Role,
} from "../models/index.js";
import {
  hashInvitationToken,
  verifyInvitationToken,
} from "../utils/invitationToken.js";

const INVALID_INVITATION_MESSAGE =
  "This invitation is invalid or is no longer available.";

export class CollegeCoordinatorInvitationVerificationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "CollegeCoordinatorInvitationVerificationError";
    this.statusCode = statusCode;
  }
}

const invalidInvitation = () =>
  new CollegeCoordinatorInvitationVerificationError(
    INVALID_INVITATION_MESSAGE
  );

const expireInvitationIfNeeded = async (invitation, now) => {
  const expiresAt = new Date(invitation.expiresAt);

  if (Number.isNaN(expiresAt.getTime())) {
    throw invalidInvitation();
  }

  const canExpire =
    (invitation.status === "PENDING" &&
      invitation.deliveryStatus === "PENDING") ||
    (invitation.status === "SENT" && invitation.deliveryStatus === "SENT");

  if (!canExpire || expiresAt.getTime() > now.getTime()) {
    return;
  }

  await CollegeCoordinatorInvitation.update(
    { status: "EXPIRED" },
    {
      where: {
        id: invitation.id,
        status: invitation.status,
        deliveryStatus: invitation.deliveryStatus,
        expiresAt: { [Op.lte]: now },
      },
    }
  );

  throw new CollegeCoordinatorInvitationVerificationError(
    "This invitation has expired.",
    410
  );
};

export const verifyCollegeCoordinatorInvitation = async (
  { token },
  now = new Date()
) => {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError("A valid verification time is required.");
  }

  let tokenHash;

  try {
    tokenHash = hashInvitationToken(token);
  } catch {
    throw invalidInvitation();
  }

  const invitation = await CollegeCoordinatorInvitation.findOne({
    where: { tokenHash },
    attributes: [
      "id",
      "email",
      "tokenHash",
      "status",
      "deliveryStatus",
      "expiresAt",
    ],
    include: [
      {
        model: College,
        as: "college",
        attributes: ["name"],
        required: false,
      },
      {
        model: Role,
        as: "role",
        attributes: ["name"],
        required: false,
      },
    ],
  });

  if (
    !invitation ||
    !verifyInvitationToken(token, invitation.tokenHash)
  ) {
    throw invalidInvitation();
  }

  await expireInvitationIfNeeded(invitation, now);

  if (invitation.status !== "SENT" || invitation.deliveryStatus !== "SENT") {
    throw invalidInvitation();
  }

  if (
    !invitation.college ||
    !invitation.role ||
    invitation.role.name !== "COLLEGE_COORDINATOR"
  ) {
    throw invalidInvitation();
  }

  return {
    email: invitation.email,
    collegeName: invitation.college.name,
  };
};
