const CONSTRAINT_NAME = "college_coordinators_user_id_unique";

export async function up({ sequelize, transaction }) {
  const [duplicates] = await sequelize.query(`
    SELECT "userId"
    FROM public.college_coordinators
    WHERE "userId" IS NOT NULL
    GROUP BY "userId"
    HAVING COUNT(*) > 1
    LIMIT 1;
  `, { transaction });

  if (duplicates.length > 0) {
    throw new Error(
      "Cannot add the College Coordinator userId constraint while duplicate userId values exist."
    );
  }

  const [nullUserIds] = await sequelize.query(`
    SELECT 1
    FROM public.college_coordinators
    WHERE "userId" IS NULL
    LIMIT 1;
  `, { transaction });

  if (nullUserIds.length > 0) {
    throw new Error(
      "Cannot add the College Coordinator userId constraint while NULL userId values exist."
    );
  }

  await sequelize.query(`
    ALTER TABLE public.college_coordinators
    ADD CONSTRAINT "${CONSTRAINT_NAME}" UNIQUE ("userId");
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    ALTER TABLE public.college_coordinators
    DROP CONSTRAINT IF EXISTS "${CONSTRAINT_NAME}";
  `, { transaction });
}
