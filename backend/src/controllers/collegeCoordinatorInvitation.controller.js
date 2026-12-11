import {
  CollegeCoordinatorInvitationVerificationError,
  verifyCollegeCoordinatorInvitation,
} from "../services/collegeCoordinatorInvitationVerification.service.js";

export const verifyInvitation = async (req, res) => {
  try {
    const data = await verifyCollegeCoordinatorInvitation({
      token: req.body.token,
    });

    return res.status(200).json({
      success: true,
      message: "Invitation verified successfully.",
      data,
    });
  } catch (error) {
    if (error instanceof CollegeCoordinatorInvitationVerificationError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("College Coordinator invitation verification failed.", {
      errorName: error?.name || "Error",
    });

    return res.status(500).json({
      success: false,
      message: "The invitation could not be verified.",
    });
  }
};
