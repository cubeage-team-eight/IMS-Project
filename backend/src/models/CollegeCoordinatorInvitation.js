import { DataTypes, Op } from "sequelize";
import { sequelize } from "../config/database.js";

const CollegeCoordinatorInvitation = sequelize.define(
  "CollegeCoordinatorInvitation",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    collegeId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    roleId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      set(value) {
        this.setDataValue(
          "email",
          typeof value === "string" ? value.trim().toLowerCase() : value
        );
      },
      validate: {
        isEmail: true,
      },
    },

    tokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      validate: {
        is: /^[a-f0-9]{64}$/i,
      },
    },

    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "PENDING",
      validate: {
        isIn: [["PENDING", "SENT", "ACCEPTED", "EXPIRED", "REVOKED"]],
      },
    },

    deliveryStatus: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "PENDING",
      validate: {
        isIn: [["PENDING", "SENT", "FAILED"]],
      },
    },

    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    sentAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    acceptedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    revokedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    tableName: "college_coordinator_invitations",
    timestamps: true,
    indexes: [
      {
        name: "college_coordinator_invitations_token_hash_unique",
        unique: true,
        fields: ["tokenHash"],
      },
      {
        name: "college_coordinator_invitations_active_email_college_unique",
        unique: true,
        fields: ["collegeId", "email"],
        where: {
          status: {
            [Op.in]: ["PENDING", "SENT"],
          },
        },
      },
      {
        name: "college_coordinator_invitations_college_created_at_idx",
        fields: ["collegeId", "createdAt"],
      },
    ],
    validate: {
      acceptedTimestampMatchesStatus() {
        const isAccepted = this.status === "ACCEPTED";
        const hasAcceptedAt = this.acceptedAt != null;

        if (isAccepted !== hasAcceptedAt) {
          throw new Error(
            "acceptedAt must be set exactly when an invitation is accepted"
          );
        }
      },
      revokedTimestampMatchesStatus() {
        const isRevoked = this.status === "REVOKED";
        const hasRevokedAt = this.revokedAt != null;

        if (isRevoked !== hasRevokedAt) {
          throw new Error(
            "revokedAt must be set exactly when an invitation is revoked"
          );
        }
      },
      deliveryTimestampMatchesStatus() {
        const wasSent = this.deliveryStatus === "SENT";
        const hasSentAt = this.sentAt != null;

        if (wasSent !== hasSentAt) {
          throw new Error(
            "sentAt must be set exactly when invitation delivery succeeds"
          );
        }
      },
      sentInvitationsRequireSuccessfulDelivery() {
        if (
          ["SENT", "ACCEPTED"].includes(this.status) &&
          this.deliveryStatus !== "SENT"
        ) {
          throw new Error(
            "Sent and accepted invitations must have successful delivery status"
          );
        }
      },
      pendingInvitationsRequirePendingDelivery() {
        if (
          this.status === "PENDING" &&
          this.deliveryStatus !== "PENDING"
        ) {
          throw new Error(
            "Pending invitations must have pending delivery status"
          );
        }
      },
      failedDeliveryRequiresRevocation() {
        if (
          this.deliveryStatus === "FAILED" &&
          this.status !== "REVOKED"
        ) {
          throw new Error("Failed invitation delivery must revoke the invitation");
        }
      },
    },
  }
);

export default CollegeCoordinatorInvitation;
