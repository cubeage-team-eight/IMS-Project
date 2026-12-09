
export async function up({ sequelize, transaction }) {
  const [result] = await sequelize.query(
    `SELECT COUNT(*) AS total FROM public.student_feedback;`,
    { transaction }
  );

  if (Number(result[0].total) > 0) {
    throw new Error(
      "Student feedback records already exist. Migration stopped to protect existing feedback."
    );
  }

  await sequelize.query(`
    ALTER TABLE public.student_feedback
      DROP CONSTRAINT IF EXISTS student_feedback_internship_fkey,
      DROP CONSTRAINT IF EXISTS student_feedback_student_internship_unique;

    ALTER TABLE public.student_feedback
      DROP COLUMN IF EXISTS "internshipId";

    ALTER TABLE public.student_feedback
      ADD COLUMN "batchId" UUID NOT NULL;

    ALTER TABLE public.student_feedback
      ADD CONSTRAINT student_feedback_batch_fkey
      FOREIGN KEY ("batchId")
      REFERENCES public.batches("id")
      ON UPDATE CASCADE
      ON DELETE CASCADE;

    ALTER TABLE public.student_feedback
      ADD CONSTRAINT student_feedback_student_batch_unique
      UNIQUE ("studentId", "batchId");
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    ALTER TABLE public.student_feedback
      DROP CONSTRAINT IF EXISTS student_feedback_student_batch_unique,
      DROP CONSTRAINT IF EXISTS student_feedback_batch_fkey;

    ALTER TABLE public.student_feedback
      DROP COLUMN IF EXISTS "batchId";

    ALTER TABLE public.student_feedback
      ADD COLUMN "internshipId" UUID;

    ALTER TABLE public.student_feedback
      ADD CONSTRAINT student_feedback_internship_fkey
      FOREIGN KEY ("internshipId")
      REFERENCES public.internships("id")
      ON UPDATE CASCADE
      ON DELETE CASCADE;

    ALTER TABLE public.student_feedback
      ADD CONSTRAINT student_feedback_student_internship_unique
      UNIQUE ("studentId", "internshipId");
  `, { transaction });
}
