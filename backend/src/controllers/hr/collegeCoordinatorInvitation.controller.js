const safeInvitationResult = ({ email, status, message, invitationId }) => ({
  email,
  status,
  message,
  ...(invitationId ? { invitationId } : {}),
});

export const createCollegeCoordinatorInvitationHandler = (createInvitations) =>
  async (req, res) => {
    try {
      const results = await createInvitations({
        collegeId: req.params.collegeId,
        emails: req.body.emails,
        createdBy: req.user.id,
      });

      return res.status(200).json({
        success: true,
        message: "Coordinator invitation processing completed.",
        data: results.map(safeInvitationResult),
      });
    } catch (error) {
      if (error?.name === "CollegeCoordinatorInvitationServiceError") {
        return res.status(error.status || 400).json({
          success: false,
          message: error.message,
        });
      }

      console.error("Coordinator invitation request failed.", {
        errorName: error?.name || "Error",
      });

      return res.status(500).json({
        success: false,
        message: "The coordinator invitations could not be created.",
      });
    }
  };
