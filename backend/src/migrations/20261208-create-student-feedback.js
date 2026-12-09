export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    CREATE TABLE public.student_feedback (
      "id" UUID PRIMARY KEY,

      "studentId" UUID NOT NULL,
      "internshipId" UUID NOT NULL,
      "mentorId" UUID NULL,

      -- Mentor Feedback
      "mentorCommunication" VARCHAR(30) NOT NULL,
      "mentorGuidance" VARCHAR(30) NOT NULL,
      "mentorAvailability" VARCHAR(30) NOT NULL,
      "mentorTechnicalSupport" VARCHAR(30) NOT NULL,
      "mentorExperience" TEXT NULL,
      "mentorSuggestions" TEXT NULL,

      -- Company Feedback
      "companyEnvironment" VARCHAR(40) NOT NULL,
      "companyLearning" VARCHAR(40) NOT NULL,
      "companyTaskAllocation" VARCHAR(40) NOT NULL,
      "companyCollaboration" VARCHAR(40) NOT NULL,
      "companyExperience" TEXT NULL,
      "companySuggestions" TEXT NULL,

      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT "student_feedback_student_fkey"
        FOREIGN KEY ("studentId")
        REFERENCES public.students("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

      CONSTRAINT "student_feedback_internship_fkey"
        FOREIGN KEY ("internshipId")
        REFERENCES public.internships("id")
        ON UPDATE CASCADE
        ON DELETE CASCADE,

      CONSTRAINT "student_feedback_mentor_fkey"
        FOREIGN KEY ("mentorId")
        REFERENCES public.mentors("id")
        ON UPDATE CASCADE
        ON DELETE SET NULL,

      CONSTRAINT "student_feedback_student_internship_unique"
        UNIQUE ("studentId", "internshipId")
    );
  `, { transaction });
}

export async function down({ sequelize, transaction }) {
  await sequelize.query(`
    DROP TABLE IF EXISTS public.student_feedback;
  `, { transaction });
}