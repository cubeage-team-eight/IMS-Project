import feedbackService from "../../services/student/feedback.service.js";

// Get batches available for feedback
export const getMyInternships = async (req, res) => {
  try {
    const batches = await feedbackService.getMyInternships(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Batches fetched successfully",
      data: batches,
    });
  } catch (error) {
    console.error("Get student batches error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Submit student feedback
export const submitFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.submitFeedback(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      data: feedback,
    });
  } catch (error) {
    console.error("Submit student feedback error:", error);

    const statusCode =
      error.message === "Student profile not found" ? 404 :
      error.message === "This batch is not assigned to you" ? 403 :
      error.message === "Internship batch not found" ? 404 :
      error.message === "Feedback has already been submitted" ? 409 :
      400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// Get previously submitted feedback
export const getMyFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.getMyFeedback(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Feedback fetched successfully",
      data: feedback,
    });
  } catch (error) {
    console.error("Get student feedback error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};