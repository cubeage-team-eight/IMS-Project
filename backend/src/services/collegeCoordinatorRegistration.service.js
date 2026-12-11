import { Op } from "sequelize";
import { sequelize } from "../config/database.js";
import {
  College,
  CollegeCoordinator,
  CollegeCoordinatorInvitation,
  Role,
  User,
} from "../models/index.js";
import {
  hashInvitationToken,
  verifyInvitationToken,
} from "../utils/invitationToken.js";
import { createUser } from "./user.service.js";

const ACTIVE_INVITATION_STATUSES = ["PENDING", "SENT"];
const INVALID_INVITATION_MESSAGE =
  "This invitation is invalid or is no longer available.";
const DUPLICATE_ACCOUNT_MESSAGE =
  "An account with the invited email already exists.";

export class CollegeCoordinatorRegistrationServiceError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "CollegeCoordinatorRegistrationServiceError";
    this.statusCode = statusCode;
  }
}

const invalidInvitation = () =>
  new CollegeCoordinatorRegistrationServiceError(
    INVALID_INVITATION_MESSAGE
  );

const duplicateAccount = () =>
  new CollegeCoordinatorRegistrationServiceError(
    DUPLICATE_ACCOUNT_MESSAGE,
    409
  );

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const isExpired = (invitation, now) => {
  const expiresAt = new Date(invitation.expiresAt);

  if (Number.isNaN(expiresAt.getTime())) {
    throw invalidInvitation();
  }

  return expiresAt.getTime() <= now.getTime();
};

const isExpirableInvitation = (invitation) =>
  (invitation.status === "PENDING" &&
    invitation.deliveryStatus === "PENDING") ||
  (invitation.status === "SENT" && invitation.deliveryStatus === "SENT");

const createSafeRegistrationResult = ({
  user,
  coordinator,
  collegeName,
}) => ({
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: "COLLEGE_COORDINATOR",
  },
  coordinator: {
    id: coordinator.id,
    firstName: coordinator.firstName,
    lastName: coordinator.lastName,
    email: coordinator.email,
    phone: coordinator.phone,
    designation: coordinator.designation,
    status: coordinator.status,
    collegeName,
  },
});

const isUniqueConstraintError = (error) =>
  error?.name === "SequelizeUniqueConstraintError";

const registerWithInvitation = async ({
  token,
  tokenHash,
  firstName,
  lastName,
  phone,
  designation,
  password,
  now,
}) =>
  sequelize.transaction(async (transaction) => {
    const invitation = await CollegeCoordinatorInvitation.findOne({
      where: { tokenHash },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (
      !invitation ||
      !verifyInvitationToken(token, invitation.tokenHash)
    ) {
      throw invalidInvitation();
    }

    if (
      ACTIVE_INVITATION_STATUSES.includes(invitation.status) &&
      isExpirableInvitation(invitation) &&
      isExpired(invitation, now)
    ) {
      await invitation.update(
        { status: "EXPIRED" },
        { transaction }
      );

      return { outcome: "expired" };
    }

    if (
      invitation.status !== "SENT" ||
      invitation.deliveryStatus !== "SENT" ||
      isExpired(invitation, now)
    ) {
      throw invalidInvitation();
    }

    const email = normalizeEmail(invitation.email);

    if (!email) {
      throw invalidInvitation();
    }

    const college = await College.findByPk(invitation.collegeId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const role = await Role.findByPk(invitation.roleId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!college || !college.isActive) {
      throw invalidInvitation();
    }

    if (
      !role ||
      !role.isActive ||
      role.name !== "COLLEGE_COORDINATOR"
    ) {
      throw invalidInvitation();
    }

    // Other account-creation flows are not serialized by this invitation transaction.
    const existingUser = await User.findOne({
      where: { email: { [Op.iLike]: email } },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existingUser) {
      throw duplicateAccount();
    }

    const name = `${firstName} ${lastName}`;
    let user;

    try {
      user = await createUser(
        {
          name,
          email,
          password,
          roleId: invitation.roleId,
        },
        { transaction }
      );
    } catch (error) {
      if (error?.message === "User already exists with this email") {
        throw duplicateAccount();
      }

      if (error?.message === "Invalid or inactive role") {
        throw invalidInvitation();
      }

      throw error;
    }

    const coordinator = await CollegeCoordinator.create(
      {
        userId: user.id,
        collegeId: invitation.collegeId,
        firstName,
        lastName,
        email,
        phone,
        designation,
      },
      { transaction }
    );

    await invitation.update(
      {
        status: "ACCEPTED",
        acceptedAt: now,
      },
      { transaction }
    );

    return {
      outcome: "registered",
      data: createSafeRegistrationResult({
        user,
        coordinator,
        collegeName: college.name,
      }),
    };
  });

export const registerCollegeCoordinator = async ({
  token,
  firstName,
  lastName,
  phone,
  designation,
  password,
}) => {
  let tokenHash;

  try {
    tokenHash = hashInvitationToken(token);
  } catch {
    throw invalidInvitation();
  }

  const now = new Date();
  let outcome;

  try {
    outcome = await registerWithInvitation({
      token,
      tokenHash,
      firstName,
      lastName,
      phone,
      designation,
      password,
      now,
    });
  } catch (error) {
    if (
      error instanceof CollegeCoordinatorRegistrationServiceError
    ) {
      throw error;
    }

    if (isUniqueConstraintError(error)) {
      throw duplicateAccount();
    }

    throw error;
  }

  if (outcome.outcome === "expired") {
    throw new CollegeCoordinatorRegistrationServiceError(
      "This invitation has expired.",
      410
    );
  }

  return outcome.data;
};
