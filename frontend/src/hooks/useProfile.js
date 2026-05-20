/**
 * src/hooks/useProfile.js
 * ─────────────────────────────────────────────
 * Custom hook encapsulating profile API logic.
 * Manages loading, error, and success states.
 */

import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { profileAPI } from "../utils/api";

const useProfile = () => {
  const [profile, setProfile]     = useState(null);
  const [profiles, setProfiles]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  /**
   * submitProfile
   * Sends form data via POST and stores the returned profile.
   * Returns the created profile on success, null on failure.
   */
  const submitProfile = useCallback(async (formData) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await profileAPI.create(formData);

      if (data.success) {
        setProfile(data.data);
        toast.success(data.message || "Profile created! 🎉", {
          duration: 4000,
          icon: "✨",
        });
        return data.data;
      }
    } catch (err) {
      const message = err.displayMessage || "Failed to create profile";

      // Handle validation errors (array of field errors from backend)
      if (err.response?.data?.errors?.length) {
        const errList = err.response.data.errors
          .map((e) => `• ${e.message}`)
          .join("\n");
        toast.error(`Validation errors:\n${errList}`, { duration: 6000 });
      } else {
        toast.error(message, { duration: 4000 });
      }

      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * fetchAllProfiles
   * Gets all saved profiles from the backend.
   */
  const fetchAllProfiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await profileAPI.getAll();
      if (data.success) {
        setProfiles(data.data);
      }
    } catch (err) {
      setError(err.displayMessage || "Failed to fetch profiles");
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * deleteProfile
   * Deletes a profile by ID and removes it from local state.
   */
  const deleteProfile = useCallback(async (id) => {
    try {
      await profileAPI.delete(id);
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      if (profile?.id === id) setProfile(null);
      toast.success("Profile deleted.");
    } catch (err) {
      toast.error(err.displayMessage || "Failed to delete profile");
    }
  }, [profile]);

  /**
   * resetProfile
   * Clears the current profile from state (to show form again).
   */
  const resetProfile = useCallback(() => {
    setProfile(null);
    setError(null);
  }, []);

  return {
    profile,
    profiles,
    loading,
    error,
    submitProfile,
    fetchAllProfiles,
    deleteProfile,
    resetProfile,
  };
};

export default useProfile;
