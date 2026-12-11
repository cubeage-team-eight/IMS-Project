import {
  createCoordinatorInvitationResults,
  createFailedCoordinatorInvitationResults,
} from "../utils/collegeCoordinatorInvitations.js";

export const saveCollegeWithCoordinatorInvitations = async ({
  collegeData,
  editingCollegeId,
  emails,
  createCollege,
  updateCollege,
  inviteCollegeCoordinators,
}) => {
  if (editingCollegeId) {
    await updateCollege(editingCollegeId, collegeData);
    return { kind: "updated" };
  }

  const collegeResponse = await createCollege(collegeData);

  if (collegeResponse?.success !== true) {
    return {
      kind: "creation_failed",
      message: collegeResponse?.message || "Failed to add college",
    };
  }

  if (emails.length === 0) {
    return {
      kind: "created",
      message: "College created successfully.",
      results: [],
    };
  }

  const collegeId = collegeResponse.data?.id;

  if (!collegeId) {
    return {
      kind: "created",
      message:
        "College created successfully, but coordinator invitations could not be completed.",
      results: createFailedCoordinatorInvitationResults(
        emails,
        "The college was created, but its ID was unavailable for sending invitations."
      ),
    };
  }

  let results;

  try {
    const invitationResponse = await inviteCollegeCoordinators(
      collegeId,
      emails
    );

    results =
      invitationResponse?.success === true &&
      Array.isArray(invitationResponse.data)
        ? createCoordinatorInvitationResults(
            emails,
            invitationResponse.data
          )
        : createFailedCoordinatorInvitationResults(
            emails,
            "The invitation request did not return per-email results."
          );
  } catch {
    results = createFailedCoordinatorInvitationResults(
      emails,
      "The college was created, but the invitation request failed."
    );
  }

  const allInvitationsSent =
    results.length === emails.length &&
    results.every((result) => result.status === "sent");

  return {
    kind: "created",
    message: allInvitationsSent
      ? "College created successfully and all coordinator invitations were sent."
      : "College created successfully, but some coordinator invitations were not completed.",
    results,
  };
};
