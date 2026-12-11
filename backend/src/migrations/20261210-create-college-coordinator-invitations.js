export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    CREATE TABLE public.college_coordinator_invitations (
      "id" UUID PRIMARY KEY,
      "collegeId" UUID NOT NULL,
      "roleId" UUID NOT NULL,
      "email" VARCHAR(150) NOT NULL,
      "tokenHash" VARCHAR(64) NOT NULL,
      "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      "deliveryStatus" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "sentAt" TIMESTAMPTZ NULL,
      "acceptedAt" TIMESTAMPTZ NULL,
      "revokedAt" TIMESTAMPTZ NULL,
      "createdBy" UUID NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT "college_coordinator_invitations_email_normalized_check"
        CHECK ("email" = LOWER(BTRIM("email"))),

      CONSTRAINT "college_coordinator_invitations_token_hash_format_check"
        CHECK ("tokenHash" ~ '^[0-9A-Fa-f]{64}$'),

      CONSTRAINT "college_coordinator_invitations_status_check"
        CHECK ("status" IN ('PENDING', 'SENT', 'ACCEPTED', 'EXPIRED', 'REVOKED')),

      CONSTRAINT "college_coordinator_invitations_delivery_status_check"
        CHECK ("deliveryStatus" IN ('PENDING', 'SENT', 'FAILED')),

      CONSTRAINT "college_coordinator_invitations_accepted_timestamp_check"
        CHECK (
          ("status" = 'ACCEPTED' AND "acceptedAt" IS NOT NULL)
          OR ("status" <> 'ACCEPTED' AND "acceptedAt" IS NULL)
        ),

      CONSTRAINT "college_coordinator_invitations_revoked_timestamp_check"
        CHECK (
          ("status" = 'REVOKED' AND "revokedAt" IS NOT NULL)
          OR ("status" <> 'REVOKED' AND "revokedAt" IS NULL)
        ),

      CONSTRAINT "college_coordinator_invitations_delivery_timestamp_check"
        CHECK (
          ("deliveryStatus" = 'SENT' AND "sentAt" IS NOT NULL)
          OR ("deliveryStatus" <> 'SENT' AND "sentAt" IS NULL)
        ),

      CONSTRAINT "college_coordinator_invitations_sent_status_check"
        CHECK (
          "status" NOT IN ('SENT', 'ACCEPTED')
          OR "deliveryStatus" = 'SENT'
        ),

      CONSTRAINT "college_coordinator_invitations_pending_delivery_check"
        CHECK (
          "status" <> 'PENDING'
          OR "deliveryStatus" = 'PENDING'
        ),

      CONSTRAINT "college_coordinator_invitations_failed_delivery_check"
        CHECK (
          "deliveryStatus" <> 'FAILED'
          OR "status" = 'REVOKED'
        ),

      CONSTRAINT "college_coordinator_invitations_token_hash_unique"
        UNIQUE ("tokenHash"),

      CONSTRAINT "college_coordinator_invitations_college_fkey"
        FOREIGN KEY ("collegeId")
        REFERENCES public.colleges("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

      CONSTRAINT "college_coordinator_invitations_role_fkey"
        FOREIGN KEY ("roleId")
        REFERENCES public.roles("id")
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT "college_coordinator_invitations_created_by_fkey"
        FOREIGN KEY ("createdBy")
        REFERENCES public.users("id")
        ON UPDATE CASCADE
        ON DELETE SET NULL
    );

    CREATE UNIQUE INDEX "college_coordinator_invitations_active_email_college_unique"
      ON public.college_coordinator_invitations ("collegeId", "email")
      WHERE "status" IN ('PENDING', 'SENT');

    CREATE INDEX "college_coordinator_invitations_college_created_at_idx"
      ON public.college_coordinator_invitations ("collegeId", "createdAt");
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    DROP TABLE IF EXISTS public.college_coordinator_invitations;
  `, { transaction });
}
