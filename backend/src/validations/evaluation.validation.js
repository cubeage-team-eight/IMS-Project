
import Joi from "joi";

export const createEvaluationValidation = Joi.object({
  studentId: Joi.string().uuid().required(),

  technicalSkills: Joi.number().integer().min(1).max(5).required(),

  communicationSkills: Joi.number().integer().min(1).max(5).required(),

  punctuality: Joi.number().integer().min(1).max(5).required(),

  teamwork: Joi.number().integer().min(1).max(5).required(),

  remarks: Joi.string().allow("").optional(),

  isFinal: Joi.boolean().optional(),
});

export const submitEvaluationFeedbackValidation = Joi.object({
  recommendation: Joi.string()
    .valid("Highly Recommended", "Recommended", "Not Recommended")
    .required(),

  performanceSummary: Joi.string().trim().min(1).required(),

  technicalProficiency: Joi.string().trim().min(1).required(),
});
