export async function up({ sequelize, transaction }) {
  await sequelize.query(`
    ALTER TYPE public.enum_projects_status
    ADD VALUE IF NOT EXISTS 'CANCELLED';
  `, { transaction });
}
