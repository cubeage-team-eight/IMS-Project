const DEFAULT_INVITATION_TTL_HOURS = 72;
const MAX_INVITATION_TTL_HOURS = 8760;
const configuredTtl = process.env.COLLEGE_COORDINATOR_INVITATION_TTL_HOURS;

const invitationTtlHours =
  configuredTtl === undefined
    ? DEFAULT_INVITATION_TTL_HOURS
    : Number(configuredTtl);

if (
  !Number.isSafeInteger(invitationTtlHours) ||
  invitationTtlHours <= 0 ||
  invitationTtlHours > MAX_INVITATION_TTL_HOURS
) {
  throw new Error(
    "COLLEGE_COORDINATOR_INVITATION_TTL_HOURS must be an integer between 1 and 8760"
  );
}

export const COLLEGE_COORDINATOR_INVITATION_TTL_HOURS = invitationTtlHours;
