export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    DO $$
    BEGIN
      CREATE TYPE public.enum_daily_reports_status AS ENUM (
        'PENDING',
        'REVIEWED',
        'REVISION_REQUIRED'
      );
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END
    $$;

    CREATE TABLE public.daily_reports (
      "id" UUID PRIMARY KEY,

      "studentId" UUID NOT NULL,
      "mentorId" UUID NOT NULL,

      "title" VARCHAR(255) NOT NULL,
      "technology" VARCHAR(255) NOT NULL,
      "description" TEXT NOT NULL,

      "hoursWorked" DECIMAL(4,2) NOT NULL,

      "reportDate" DATE NOT NULL DEFAULT CURRENT_DATE,

      "status" public.enum_daily_reports_status
        NOT NULL DEFAULT 'PENDING',

      "mentorRemark" TEXT NULL,
      "reviewedAt" TIMESTAMPTZ NULL,

      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT daily_reports_student_fkey
        FOREIGN KEY ("studentId")
        REFERENCES public.students("id")
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT daily_reports_mentor_fkey
        FOREIGN KEY ("mentorId")
        REFERENCES public.mentors("id")
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT daily_reports_hours_check
        CHECK ("hoursWorked" > 0 AND "hoursWorked" <= 24)
    );

    CREATE INDEX daily_reports_student_date_idx
      ON public.daily_reports ("studentId", "reportDate");

    CREATE INDEX daily_reports_mentor_date_idx
      ON public.daily_reports ("mentorId", "reportDate");
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    DROP TABLE IF EXISTS public.daily_reports;
    DROP TYPE IF EXISTS public.enum_daily_reports_status;
  `, { transaction });
}
