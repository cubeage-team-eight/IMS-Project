import Joi from "joi";

export const verifyCollegeCoordinatorInvitationBodyValidation = Joi.object({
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
  .prefs({ stripUnknown: false })
  .required();
