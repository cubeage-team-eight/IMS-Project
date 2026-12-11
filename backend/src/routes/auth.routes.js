
import express from "express";

import {
  login,
  getMe,
} from "../controllers/auth/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// Public registration disabled for all roles.
// Future account creation will happen through authorized invitation flows.
router.post("/register", (req, res) => {
  return res.status(403).json({
    success: false,
    message:
      "Public registration is disabled. An invitation is required to create an account.",
  });
});

router.post("/login", login);
router.get("/me", authMiddleware, getMe);

export default router;
