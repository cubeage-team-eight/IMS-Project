import { Op } from "sequelize";
import { sequelize } from "../config/database.js";
import { College, CollegeCoordinatorInvitation, Role, User } from "../models/index.js";
import { COLLEGE_COORDINATOR_INVITATION_TTL_HOURS } from "../config/invitation.js";
import { generateInvitationToken } from "../utils/invitationToken.js";
import {
  createCollegeCoordinatorInvitationBodyValidation,
  createCollegeCoordinatorInvitationParamsValidation,
} from "../validations/collegeCoordinatorInvitation.validation.js";
import { sendCollegeCoordinatorInvitation } from "./email.service.js";

const ACTIVE_INVITATION_STATUSES = ["PENDING", "SENT"];
const ACTIVE_INVITATION_CONSTRAINT =
  "college_coordinator_invitations_active_email_college_unique";

export class CollegeCoordinatorInvitationServiceError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "CollegeCoordinatorInvitationServiceError";
    this.status = status;
  }
}

const validateRequest = (collegeId, emails) => {
  const paramsResult =
    createCollegeCoordinatorInvitationParamsValidation.validate({ collegeId });

  if (paramsResult.error) {
    throw new CollegeCoordinatorInvitationServiceError(
      "A valid college ID is required."
    );
  }

  const bodyResult =
    createCollegeCoordinatorInvitationBodyValidation.validate({ emails });

  if (bodyResult.error) {
    throw new CollegeCoordinatorInvitationServiceError(
      bodyResult.error.details.map((detail) => detail.message).join(" ")
    );
  }

  return bodyResult.value.emails.map((email) => email.trim().toLowerCase());
};

const isActiveInvitationConflict = (error) =>
  error?.name === "SequelizeUniqueConstraintError" &&
  [
    error.parent?.constraint,
    error.original?.constraint,
    error.constraint,
  ].includes(ACTIVE_INVITATION_CONSTRAINT);

const invitationResult = (email, status, message, invitationId) => ({
  email,
  status,
  message,
  ...(invitationId ? { invitationId } : {}),
});

const expirePastInvitations = async ({
  collegeId,
  email,
  now,
  transaction,
}) => {
  const expiredInvitations = await CollegeCoordinatorInvitation.findAll({
    where: {
      collegeId,
      email,
      status: { [Op.in]: ACTIVE_INVITATION_STATUSES },
      expiresAt: { [Op.lte]: now },
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  for (const invitation of expiredInvitations) {
    await invitation.update(
      { status: "EXPIRED" },
      { transaction }
    );
  }
};

const createInvitationRecord = async ({
  college,
  role,
  email,
  createdBy,
}) => {
  const now = new Date();

  return sequelize.transaction(async (transaction) => {
    const existingUser = await User.findOne({
      where: { email: { [Op.iLike]: email } },
      transaction,
    });

    if (existingUser) {
      return {
        result: invitationResult(
          email,
          "already_registered",
          "This email already belongs to a registered account."
        ),
      };
    }

    await expirePastInvitations({
      collegeId: college.id,
      email,
      now,
      transaction,
    });

    const activeInvitation = await CollegeCoordinatorInvitation.findOne({
      where: {
        collegeId: college.id,
        email,
        status: { [Op.in]: ACTIVE_INVITATION_STATUSES },
        expiresAt: { [Op.gt]: now },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (activeInvitation) {
      return {
        result: invitationResult(
          email,
          "active_invitation_exists",
          "An active invitation already exists for this college and email.",
          activeInvitation.id
        ),
      };
    }

    const { rawToken, tokenHash } = generateInvitationToken();
    const expiresAt = new Date(
      now.getTime() + COLLEGE_COORDINATOR_INVITATION_TTL_HOURS * 60 * 60 * 1000
    );

    const invitation = await CollegeCoordinatorInvitation.create(
      {
        collegeId: college.id,
        roleId: role.id,
        email,
        tokenHash,
        status: "PENDING",
        deliveryStatus: "PENDING",
        expiresAt,
        createdBy: createdBy || null,
      },
      { transaction }
    );

    return { invitation, rawToken };
  });
};

const updateDeliveryState = async (invitationId, state) =>
  sequelize.transaction(async (transaction) => {
    const invitation = await CollegeCoordinatorInvitation.findByPk(
      invitationId,
      {
        transaction,
        lock: transaction.LOCK.UPDATE,
      }
    );

    if (
      !invitation ||
      invitation.status !== "PENDING" ||
      invitation.deliveryStatus !== "PENDING"
    ) {
      throw new Error("Invitation is no longer awaiting delivery.");
    }

    await invitation.update(state, { transaction });
  });

const logInvitationError = (error, invitationId) => {
  console.error("College Coordinator invitation processing failed.", {
    invitationId,
    errorName: error?.name || "Error",
  });
};

const sendInvitationForEmail = async ({
  college,
  role,
  email,
  createdBy,
}) => {
  let created;

  try {
    created = await createInvitationRecord({
      college,
      role,
      email,
      createdBy,
    });
  } catch (error) {
    if (isActiveInvitationConflict(error)) {
      return invitationResult(
        email,
        "active_invitation_exists",
        "An active invitation already exists for this college and email."
      );
    }

    logInvitationError(error);
    return invitationResult(
      email,
      "processing_failed",
      "The invitation could not be created."
    );
  }

  if (created.result) {
    return created.result;
  }

  const { invitation, rawToken } = created;

  try {
    await sendCollegeCoordinatorInvitation({
      email,
      collegeName: college.name,
      rawToken,
      expiresAt: invitation.expiresAt,
    });
  } catch (error) {
    logInvitationError(error, invitation.id);

    try {
      await updateDeliveryState(invitation.id, {
        status: "REVOKED",
        deliveryStatus: "FAILED",
        revokedAt: new Date(),
      });
    } catch (stateError) {
      logInvitationError(stateError, invitation.id);
      return invitationResult(
        email,
        "delivery_state_update_failed",
        "Email delivery failed and the invitation status could not be updated.",
        invitation.id
      );
    }

    return invitationResult(
      email,
      "email_delivery_failed",
      "The invitation email could not be sent.",
      invitation.id
    );
  }

  try {
    await updateDeliveryState(invitation.id, {
      status: "SENT",
      deliveryStatus: "SENT",
      sentAt: new Date(),
    });
  } catch (error) {
    logInvitationError(error, invitation.id);
    return invitationResult(
      email,
      "sent_state_update_failed",
      "The email was sent, but the invitation status could not be updated.",
      invitation.id
    );
  }

  return invitationResult(
    email,
    "sent",
    "The invitation email was sent successfully.",
    invitation.id
  );
};

export const createCollegeCoordinatorInvitations = async ({
  collegeId,
  emails,
  createdBy,
}) => {
  const normalizedEmails = validateRequest(collegeId, emails);
  const college = await College.findByPk(collegeId);

  if (!college) {
    return normalizedEmails.map((email) =>
      invitationResult(
        email,
        "college_not_found",
        "The requested college was not found."
      )
    );
  }

  const role = await Role.findOne({
    where: { name: "COLLEGE_COORDINATOR" },
  });

  if (!role) {
    throw new CollegeCoordinatorInvitationServiceError(
      "The College Coordinator role is not configured.",
      500
    );
  }

  const results = [];

  for (const email of normalizedEmails) {
    results.push(
      await sendInvitationForEmail({
        college,
        role,
        email,
        createdBy,
      })
    );
  }

  return results;
};
