import express from "express";
import { acceptInvitation } from "../controllers/collegeCoordinatorRegistration.controller.js";
import { verifyInvitation } from "../controllers/collegeCoordinatorInvitation.controller.js";
import validationMiddleware from "../middleware/validation.middleware.js";
import {
  collegeCoordinatorRegistrationRequestValidation,
} from "../validations/collegeCoordinatorRegistrationRequest.validation.js";
import {
  verifyCollegeCoordinatorInvitationBodyValidation,
} from "../validations/collegeCoordinatorInvitationVerification.validation.js";

const router = express.Router();

router.post(
  "/verify",
  validationMiddleware(verifyCollegeCoordinatorInvitationBodyValidation),
  verifyInvitation
);

router.post(
  "/accept",
  validationMiddleware(collegeCoordinatorRegistrationRequestValidation),
  acceptInvitation
);

export default router;
