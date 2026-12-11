import Joi from "joi";

export const collegeCoordinatorRegistrationBodyValidation = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName: Joi.string().trim().min(2).max(50).required(),
  phone: Joi.string()
    .trim()
    .pattern(/^[0-9]{10}$/)
    .required()
    .messages({
      "string.pattern.base": "Phone number must contain exactly 10 digits.",
    }),
  designation: Joi.string().trim().min(1).max(100).required(),
  password: Joi.string().min(6).max(100).required(),
  confirmPassword: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "Password and confirm password must match.",
    }),
})
  .unknown(false)
  .prefs({ stripUnknown: false })
  .required();
