/**
 * src/utils/validators.js
 * ─────────────────────────────────────────────
 * Pure validation functions for form fields.
 * Returns null on success, error string on failure.
 */

export const validators = {
  name: (value) => {
    if (!value?.trim()) return "Name is required";
    if (value.trim().length < 2) return "Name must be at least 2 characters";
    if (value.trim().length > 60) return "Name cannot exceed 60 characters";
    return null;
  },

  bio: (value) => {
    if (!value?.trim()) return "Bio is required";
    if (value.trim().length > 300) return "Bio cannot exceed 300 characters";
    return null;
  },

  email: (value) => {
    if (!value?.trim()) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value.trim())) return "Please enter a valid email address";
    return null;
  },

  imageUrl: (value) => {
    if (!value?.trim()) return null; // optional
    try {
      new URL(value.trim());
      return null;
    } catch {
      return "Please enter a valid URL (e.g., https://example.com/image.jpg)";
    }
  },

  location: (value) => {
    if (value && value.length > 100) return "Location cannot exceed 100 characters";
    return null;
  },

  socialUrl: (fieldName) => (value) => {
    if (!value?.trim()) return null; // optional
    try {
      new URL(value.trim());
      return null;
    } catch {
      return `${fieldName} must be a valid URL (include https://)`;
    }
  },
};

/**
 * Validate the entire form object at once.
 * Returns an object of { field: errorMessage } pairs.
 * Empty object means no errors.
 */
export const validateForm = (formData) => {
  const errors = {};

  const nameError = validators.name(formData.name);
  if (nameError) errors.name = nameError;

  const bioError = validators.bio(formData.bio);
  if (bioError) errors.bio = bioError;

  const emailError = validators.email(formData.email);
  if (emailError) errors.email = emailError;

  const imageUrlError = validators.imageUrl(formData.imageUrl);
  if (imageUrlError) errors.imageUrl = imageUrlError;

  const locationError = validators.location(formData.location);
  if (locationError) errors.location = locationError;

  const githubError = validators.socialUrl("GitHub")(formData.socialLinks?.github);
  if (githubError) errors["socialLinks.github"] = githubError;

  const linkedinError = validators.socialUrl("LinkedIn")(formData.socialLinks?.linkedin);
  if (linkedinError) errors["socialLinks.linkedin"] = linkedinError;

  const twitterError = validators.socialUrl("Twitter")(formData.socialLinks?.twitter);
  if (twitterError) errors["socialLinks.twitter"] = twitterError;

  const portfolioError = validators.socialUrl("Portfolio")(formData.socialLinks?.portfolio);
  if (portfolioError) errors["socialLinks.portfolio"] = portfolioError;

  return errors;
};
