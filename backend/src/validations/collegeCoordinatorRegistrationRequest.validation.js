import Joi from "joi";
import {
  collegeCoordinatorRegistrationBodyValidation,
} from "./collegeCoordinatorRegistration.validation.js";

const invitationTokenValidation = Joi.object({
  token: Joi.string()
    .pattern(/^[A-Za-z0-9_-]{43}$/)
    .required()
    .messages({
      "string.pattern.base": "A valid invitation token is required.",
      "string.empty": "A valid invitation token is required.",
      "any.required": "A valid invitation token is required.",
    }),
})
  .unknown(false)
  .required();

export const collegeCoordinatorRegistrationRequestValidation =
  invitationTokenValidation
    .concat(collegeCoordinatorRegistrationBodyValidation)
    .custom((value, helpers) => {
      const fullName = `${value.firstName} ${value.lastName}`;

      if (Array.from(fullName).length > 100) {
        return helpers.error("any.custom");
      }

      return value;
    })
    .messages({
      "any.custom":
        "First name and last name combined must not exceed 100 characters.",
    })
    .unknown(false)
    .prefs({ stripUnknown: false })
    .required();
