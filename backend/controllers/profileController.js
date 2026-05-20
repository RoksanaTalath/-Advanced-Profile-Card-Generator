/**
 * controllers/profileController.js
 * ─────────────────────────────────────────────
 * Controller functions handle the business logic
 * for each API route. Follows MVC architecture.
 *
 * Data Flow:
 *   Client → Route → Controller → Model → DB
 *                              ↓
 *                         Response JSON
 */

const { v4: uuidv4 } = require("uuid");
const { validationResult } = require("express-validator");

// Import Mongoose model (used only if MongoDB is connected)
let Profile;
try {
  Profile = require("../models/Profile");
} catch {
  Profile = null;
}

// ─────────────────────────────────────────
// In-Memory Store (fallback without MongoDB)
// ─────────────────────────────────────────
// When MongoDB is not configured, profiles are stored here.
// Data resets on server restart. Good for demos.
const inMemoryProfiles = [];

/**
 * Helper: Check if Mongoose is connected and ready
 */
const isMongoAvailable = () => {
  try {
    const mongoose = require("mongoose");
    return mongoose.connection.readyState === 1;
  } catch {
    return false;
  }
};

/**
 * Helper: Format profile data consistently for API responses
 * Ensures the same shape whether data comes from MongoDB or memory
 */
const formatProfile = (profile) => ({
  id: profile.profileId || profile.id,
  name: profile.name,
  bio: profile.bio,
  email: profile.email,
  location: profile.location || "",
  imageUrl: profile.imageUrl || "",
  skills: profile.skills || [],
  socialLinks: {
    github: profile.socialLinks?.github || "",
    linkedin: profile.socialLinks?.linkedin || "",
    twitter: profile.socialLinks?.twitter || "",
    portfolio: profile.socialLinks?.portfolio || "",
  },
  views: profile.views || 0,
  createdAt: profile.createdAt || new Date().toISOString(),
});

// ─────────────────────────────────────────
// @desc    Create a new profile
// @route   POST /api/profiles
// @access  Public
// ─────────────────────────────────────────
const createProfile = async (req, res, next) => {
  try {
    // Check for validation errors (from express-validator middleware)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: "Validation failed. Please check your input.",
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    // Destructure validated body fields
    const { name, bio, email, location, imageUrl, skills, socialLinks } =
      req.body;

    // Generate a unique ID for this profile (UUID v4)
    const profileId = uuidv4();

    // Normalize skills: support both array and comma-separated string
    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => s.trim()).filter(Boolean)
      : typeof skills === "string"
      ? skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    // Build the profile object
    const profileData = {
      profileId,
      name: name.trim(),
      bio: bio.trim(),
      email: email.trim().toLowerCase(),
      location: location?.trim() || "",
      imageUrl: imageUrl?.trim() || "",
      skills: normalizedSkills,
      socialLinks: {
        github: socialLinks?.github?.trim() || "",
        linkedin: socialLinks?.linkedin?.trim() || "",
        twitter: socialLinks?.twitter?.trim() || "",
        portfolio: socialLinks?.portfolio?.trim() || "",
      },
      views: 0,
      createdAt: new Date().toISOString(),
    };

    let savedProfile;

    if (isMongoAvailable() && Profile) {
      // ── MongoDB Path ──────────────────────────
      const newProfile = new Profile(profileData);
      savedProfile = await newProfile.save();
      console.log(`📝 Profile saved to MongoDB: ${profileId}`);
    } else {
      // ── In-Memory Path (fallback) ─────────────
      inMemoryProfiles.push(profileData);
      savedProfile = profileData;
      console.log(`📝 Profile saved to memory: ${profileId}`);
    }

    // Send success response with formatted profile
    return res.status(201).json({
      success: true,
      message: "Profile created successfully! 🎉",
      data: formatProfile(savedProfile),
    });
  } catch (error) {
    // Pass any unexpected errors to the global error handler
    next(error);
  }
};

// ─────────────────────────────────────────
// @desc    Get all profiles (latest first)
// @route   GET /api/profiles
// @access  Public
// ─────────────────────────────────────────
const getAllProfiles = async (req, res, next) => {
  try {
    let profiles;

    if (isMongoAvailable() && Profile) {
      // Fetch from MongoDB, newest first, limit 50
      profiles = await Profile.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(); // .lean() returns plain JS objects (faster, no mongoose overhead)
    } else {
      // Return in-memory profiles, newest first
      profiles = [...inMemoryProfiles].reverse().slice(0, 50);
    }

    return res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles.map(formatProfile),
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────
// @desc    Get a single profile by ID
// @route   GET /api/profiles/:id
// @access  Public
// ─────────────────────────────────────────
const getProfileById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let profile;

    if (isMongoAvailable() && Profile) {
      profile = await Profile.findOneAndUpdate(
        { profileId: id },
        { $inc: { views: 1 } }, // Increment view count on each fetch
        { new: true }
      );
    } else {
      profile = inMemoryProfiles.find((p) => p.profileId === id);
      if (profile) profile.views = (profile.views || 0) + 1;
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: `Profile with ID "${id}" not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: formatProfile(profile),
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────
// @desc    Delete a profile by ID
// @route   DELETE /api/profiles/:id
// @access  Public
// ─────────────────────────────────────────
const deleteProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isMongoAvailable() && Profile) {
      const deleted = await Profile.findOneAndDelete({ profileId: id });
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: `Profile with ID "${id}" not found.`,
        });
      }
    } else {
      const index = inMemoryProfiles.findIndex((p) => p.profileId === id);
      if (index === -1) {
        return res.status(404).json({
          success: false,
          message: `Profile with ID "${id}" not found.`,
        });
      }
      inMemoryProfiles.splice(index, 1);
    }

    return res.status(200).json({
      success: true,
      message: "Profile deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProfile,
  getAllProfiles,
  getProfileById,
  deleteProfile,
};
