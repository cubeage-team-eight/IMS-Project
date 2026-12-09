export async function up({ sequelize, transaction }) {
  await sequelize.query(
    `
    ALTER TABLE public.qr_sessions
    ADD COLUMN "sessionType" VARCHAR(20)
    NOT NULL DEFAULT 'UNKNOWN'
    CHECK ("sessionType" IN ('MORNING', 'EVENING', 'UNKNOWN'));
    `,
    { transaction }
  );
}

export async function down({ sequelize, transaction }) {
  const [rows] = await sequelize.query(
    `
    SELECT COUNT(*)::int AS count
    FROM public.qr_sessions
    WHERE "sessionType" <> 'UNKNOWN';
    `,
    { transaction }
  );

  if (rows[0].count > 0) {
    throw new Error(
      "Rollback blocked: morning/evening session data exists."
    );
  }

  await sequelize.query(
    `ALTER TABLE public.qr_sessions DROP COLUMN "sessionType";`,
    { transaction }
  );
}
