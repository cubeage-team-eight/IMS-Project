export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    CREATE TABLE public.holidays (
      "id" UUID PRIMARY KEY,
      "name" VARCHAR(150) NOT NULL,
      "date" DATE NOT NULL,
      "batchId" UUID NULL,
      "createdBy" UUID NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL,
      "updatedAt" TIMESTAMPTZ NOT NULL,

      CONSTRAINT "holidays_batchId_fkey"
        FOREIGN KEY ("batchId")
        REFERENCES public.batches("id")
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT "holidays_createdBy_fkey"
        FOREIGN KEY ("createdBy")
        REFERENCES public.users("id")
        ON UPDATE CASCADE
        ON DELETE RESTRICT
    );

    CREATE INDEX "holidays_date_idx"
      ON public.holidays ("date");

    CREATE INDEX "holidays_batch_date_idx"
      ON public.holidays ("batchId", "date");

    CREATE UNIQUE INDEX "holidays_global_date_unique_idx"
      ON public.holidays ("date")
      WHERE "batchId" IS NULL;

    CREATE UNIQUE INDEX "holidays_batch_date_unique_idx"
      ON public.holidays ("batchId", "date")
      WHERE "batchId" IS NOT NULL;
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  const [rows] = await sequelize.query(`
    SELECT COUNT(*)::INTEGER AS count
    FROM public.holidays;
  `, { transaction });

  if (rows[0].count > 0) {
    throw new Error(
      "Rollback blocked: Holiday records exist. Back up or deliberately archive them before rollback."
    );
  }

  await sequelize.query(`
    DROP TABLE public.holidays;
  `, { transaction });
}

