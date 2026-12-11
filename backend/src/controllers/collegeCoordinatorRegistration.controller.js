import {
  CollegeCoordinatorRegistrationServiceError,
  registerCollegeCoordinator,
} from "../services/collegeCoordinatorRegistration.service.js";

export const acceptInvitation = async (req, res) => {
  try {
    const data = await registerCollegeCoordinator({
      token: req.body.token,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      designation: req.body.designation,
      password: req.body.password,
    });

    return res.status(201).json({
      success: true,
      message: "College Coordinator registration completed successfully.",
      data,
    });
  } catch (error) {
    if (error instanceof CollegeCoordinatorRegistrationServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("College Coordinator registration failed.", {
      errorName: error?.name || "Error",
    });

    return res.status(500).json({
      success: false,
      message: "College Coordinator registration could not be completed.",
    });
  }
};
