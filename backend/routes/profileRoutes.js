/**
 * routes/profileRoutes.js
 * ─────────────────────────────────────────────
 * Defines REST API endpoints for the /api/profiles resource.
 * Validation middleware runs before each controller function.
 */

const express = require("express");
const { body } = require("express-validator");
const {
  createProfile,
  getAllProfiles,
  getProfileById,
  deleteProfile,
} = require("../controllers/profileController");

const router = express.Router();

// ─────────────────────────────────────────
// Validation Rules for POST /api/profiles
// ─────────────────────────────────────────
// express-validator checks req.body before the controller runs.
// Errors are collected and checked inside createProfile().
const profileValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be between 2 and 60 characters"),

  body("bio")
    .trim()
    .notEmpty()
    .withMessage("Bio is required")
    .isLength({ max: 300 })
    .withMessage("Bio cannot exceed 300 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Location cannot exceed 100 characters"),

  body("imageUrl")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true; // optional field
      try {
        new URL(value);
        return true;
      } catch {
        throw new Error("Image URL must be a valid URL (include https://)");
      }
    }),

  body("skills")
    .optional()
    .custom((value) => {
      if (Array.isArray(value) && value.length > 20)
        throw new Error("Maximum 20 skills allowed");
      return true;
    }),

  body("socialLinks.github")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true;
      try { new URL(value); return true; }
      catch { throw new Error("GitHub link must be a valid URL"); }
    }),

  body("socialLinks.linkedin")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true;
      try { new URL(value); return true; }
      catch { throw new Error("LinkedIn link must be a valid URL"); }
    }),

  body("socialLinks.twitter")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true;
      try { new URL(value); return true; }
      catch { throw new Error("Twitter link must be a valid URL"); }
    }),

  body("socialLinks.portfolio")
    .optional()
    .trim()
    .custom((value) => {
      if (!value) return true;
      try { new URL(value); return true; }
      catch { throw new Error("Portfolio link must be a valid URL"); }
    }),
];

// ─────────────────────────────────────────
// Route Definitions
// ─────────────────────────────────────────

// GET  /api/profiles       → Fetch all profiles
router.get("/", getAllProfiles);

// POST /api/profiles       → Create a new profile (with validation)
router.post("/", profileValidationRules, createProfile);

// GET  /api/profiles/:id   → Fetch a single profile by ID
router.get("/:id", getProfileById);

// DELETE /api/profiles/:id → Delete a profile by ID
router.delete("/:id", deleteProfile);

module.exports = router;
