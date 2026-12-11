import Joi from "joi";

const coordinatorEmailSchema = Joi.string()
  .trim()
  .lowercase()
  .email()
  .max(150)
  .required()
  .messages({
    "string.empty": "Coordinator email addresses must not be empty.",
    "string.email": "Each coordinator email address must be valid.",
    "string.max": "Coordinator email addresses must not exceed 150 characters.",
    "any.required": "Each coordinator email address is required.",
  });

export const createCollegeCoordinatorInvitationParamsValidation = Joi.object({
  collegeId: Joi.string().uuid().required(),
})
  .unknown(false)
  .required();

export const createCollegeCoordinatorInvitationBodyValidation = Joi.object({
  emails: Joi.array()
    .items(coordinatorEmailSchema)
    .min(1)
    .unique((firstEmail, secondEmail) =>
      firstEmail.toLowerCase() === secondEmail.toLowerCase()
    )
    .required()
    .messages({
      "array.min": "At least one coordinator email address is required.",
      "array.unique":
        "Coordinator email addresses must not contain duplicates.",
      "any.required": "Coordinator email addresses are required.",
    }),
})
  .unknown(false)
  .required();
