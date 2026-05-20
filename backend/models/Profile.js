/**
 * models/Profile.js
 * ─────────────────────────────────────────────
 * Mongoose schema for user profile documents.
 * This defines the shape of data stored in MongoDB.
 */

const mongoose = require("mongoose");

const socialLinksSchema = new mongoose.Schema(
  {
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    twitter: { type: String, default: "" },
    portfolio: { type: String, default: "" },
  },
  { _id: false } // Don't create a separate _id for this sub-document
);

const profileSchema = new mongoose.Schema(
  {
    // Unique identifier for sharing/fetching profiles
    profileId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },

    bio: {
      type: String,
      required: [true, "Bio is required"],
      trim: true,
      maxlength: [300, "Bio cannot exceed 300 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },

    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
      default: "",
    },

    imageUrl: {
      type: String,
      default: "",
    },

    // Skills stored as an array of strings
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 20,
        message: "You can add at most 20 skills",
      },
    },

    socialLinks: {
      type: socialLinksSchema,
      default: () => ({}),
    },

    // Track how many times this profile was viewed
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Virtual field: returns full name in title case (useful for display)
profileSchema.virtual("displayName").get(function () {
  return this.name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
});

// Ensure virtuals are included when converting to JSON
profileSchema.set("toJSON", { virtuals: true });

const Profile = mongoose.model("Profile", profileSchema);

module.exports = Profile;
