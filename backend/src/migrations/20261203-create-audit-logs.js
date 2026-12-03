export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    CREATE TABLE public.audit_logs (
      "id" UUID PRIMARY KEY,
      "userId" UUID NULL,
      "action" VARCHAR(100) NOT NULL,
      "targetType" VARCHAR(100) NULL,
      "targetId" VARCHAR(100) NULL,
      "targetName" VARCHAR(255) NULL,
      "description" TEXT NOT NULL,
      "type" VARCHAR(50) NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT "audit_logs_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES public.users("id")
        ON UPDATE CASCADE
        ON DELETE SET NULL
    );

    CREATE INDEX "audit_logs_createdAt_idx"
      ON public.audit_logs ("createdAt" DESC);

    CREATE INDEX "audit_logs_userId_idx"
      ON public.audit_logs ("userId");
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    DROP TABLE IF EXISTS public.audit_logs;
  `, { transaction });
}