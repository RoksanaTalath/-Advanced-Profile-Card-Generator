/**
 * src/App.js
 * ─────────────────────────────────────────────
 * Root component. Assembles the full application:
 *   - Toaster for notifications
 *   - Header
 *   - ProfileForm + LivePreview (side-by-side)
 *   - ProfileCard (shown after submit)
 *   - ProfileHistory (all saved profiles)
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import toast, { Toaster } from "react-hot-toast";
import { profileAPI } from "./utils/api";
import { validateForm, validators } from "./utils/validators";
import useLocalStorage from "./hooks/useLocalStorage";

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT FORM STATE
// ─────────────────────────────────────────────────────────────────────────────
const INITIAL_FORM = {
  name: "",
  bio: "",
  email: "",
  location: "",
  imageUrl: "",
  skills: "",
  socialLinks: { github: "", linkedin: "", twitter: "", portfolio: "" },
};

// ─────────────────────────────────────────────────────────────────────────────
// SKELETON LOADER COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const Skeleton = ({ className = "" }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

const ProfileCardSkeleton = () => (
  <div className="profile-card skeleton-card">
    <Skeleton className="skel-avatar" />
    <Skeleton className="skel-name" />
    <Skeleton className="skel-bio" />
    <Skeleton className="skel-bio skel-bio--short" />
    <div className="skel-skills-row">
      {[1, 2, 3].map((i) => <Skeleton key={i} className="skel-skill" />)}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// FORM INPUT COMPONENT — Reusable controlled input
// ─────────────────────────────────────────────────────────────────────────────
const FormInput = ({
  label, name, type = "text", value, onChange, onBlur,
  error, placeholder, required, maxLength, hint,
}) => (
  <div className="form-group">
    <label className="form-label" htmlFor={name}>
      {label} {required && <span className="required-star">*</span>}
    </label>
    {type === "textarea" ? (
      <textarea
        id={name} name={name} value={value}
        onChange={onChange} onBlur={onBlur}
        placeholder={placeholder} maxLength={maxLength}
        className={`form-input form-textarea ${error ? "input-error" : ""}`}
        rows={3}
      />
    ) : (
      <input
        id={name} name={name} type={type} value={value}
        onChange={onChange} onBlur={onBlur}
        placeholder={placeholder} maxLength={maxLength}
        className={`form-input ${error ? "input-error" : ""}`}
        autoComplete="off"
      />
    )}
    {maxLength && type === "textarea" && (
      <span className={`char-count ${value.length > maxLength * 0.9 ? "char-count--warn" : ""}`}>
        {value.length}/{maxLength}
      </span>
    )}
    {hint && !error && <p className="form-hint">{hint}</p>}
    {error && <p className="form-error-msg">{error}</p>}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// LIVE PREVIEW COMPONENT — Shows card in real-time as user types
// ─────────────────────────────────────────────────────────────────────────────
const LivePreview = ({ formData }) => {
  const skillsArray = formData.skills
    ? formData.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const hasAnyData = formData.name || formData.bio || formData.email;

  return (
    <div className="live-preview-container">
      <div className="section-header">
        <span className="live-badge">● LIVE PREVIEW</span>
        <h2 className="section-title">Card Preview</h2>
        <p className="section-subtitle">Updates as you type</p>
      </div>
      {hasAnyData ? (
        <div className="profile-card profile-card--preview">
          <div className="card-glow" />
          <div className="card-header">
            <div className="avatar-ring">
              <img
                src={formData.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || "User")}&background=6366f1&color=fff&size=200`}
                alt={formData.name || "Preview"}
                className="avatar-img"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || "U")}&background=6366f1&color=fff&size=200`; }}
              />
            </div>
            <div className="card-header-info">
              <h3 className="card-name">{formData.name || "Your Name"}</h3>
              {formData.location && (
                <p className="card-location">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {formData.location}
                </p>
              )}
              {formData.email && <p className="card-email">{formData.email}</p>}
            </div>
          </div>
          {formData.bio && <p className="card-bio">{formData.bio}</p>}
          {skillsArray.length > 0 && (
            <div className="card-skills">
              {skillsArray.slice(0, 8).map((skill, i) => (
                <span key={i} className="skill-tag">{skill}</span>
              ))}
            </div>
          )}
          <div className="card-social">
            {formData.socialLinks.github && (
              <a href={formData.socialLinks.github} className="social-link" target="_blank" rel="noreferrer">
                <GitHubIcon /> GitHub
              </a>
            )}
            {formData.socialLinks.linkedin && (
              <a href={formData.socialLinks.linkedin} className="social-link" target="_blank" rel="noreferrer">
                <LinkedInIcon /> LinkedIn
              </a>
            )}
            {formData.socialLinks.twitter && (
              <a href={formData.socialLinks.twitter} className="social-link" target="_blank" rel="noreferrer">
                <TwitterIcon /> Twitter
              </a>
            )}
            {formData.socialLinks.portfolio && (
              <a href={formData.socialLinks.portfolio} className="social-link" target="_blank" rel="noreferrer">
                <GlobeIcon /> Portfolio
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="preview-empty">
          <div className="preview-empty-icon">✦</div>
          <p>Start filling the form to see your card appear here</p>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GENERATED PROFILE CARD — Full card shown after successful API response
// ─────────────────────────────────────────────────────────────────────────────
const ProfileCard = ({ profile, onReset, cardRef }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyProfile = () => {
    const text = `
👤 ${profile.name}
📧 ${profile.email}
📍 ${profile.location || "N/A"}
📝 ${profile.bio}
🛠️ Skills: ${profile.skills.join(", ") || "N/A"}
🔗 GitHub: ${profile.socialLinks.github || "N/A"}
🔗 LinkedIn: ${profile.socialLinks.linkedin || "N/A"}
    `.trim();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast.success("Profile copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadPDF = async () => {
    const toastId = toast.loading("Generating PDF...");
    try {
      // Dynamic import to reduce initial bundle size
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const element = cardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#0f0f13",
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`${profile.name.replace(/\s+/g, "_")}_profile.pdf`);
      toast.success("PDF downloaded! 📄", { id: toastId });
    } catch (err) {
      toast.error("Could not generate PDF", { id: toastId });
    }
  };

  const handleDownloadImage = async () => {
    const toastId = toast.loading("Rendering image...");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const element = cardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, backgroundColor: "#0f0f13", useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `${profile.name.replace(/\s+/g, "_")}_profile.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("Image downloaded! 🖼️", { id: toastId });
    } catch (err) {
      toast.error("Could not render image", { id: toastId });
    }
  };

  return (
    <div className="generated-card-section">
      <div className="success-header">
        <div className="success-badge">
          <span className="success-icon">✦</span>
          Profile Generated
        </div>
        <h2 className="section-title">Your Profile Card</h2>
        <p className="section-subtitle">ID: <code className="profile-id">{profile.id}</code></p>
      </div>

      {/* The ref is attached here for PDF/image capture */}
      <div ref={cardRef} className="profile-card profile-card--generated">
        <div className="card-glow card-glow--generated" />
        <div className="card-header">
          <div className="avatar-ring avatar-ring--lg">
            <img
              src={profile.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=6366f1&color=fff&size=200`}
              alt={profile.name}
              className="avatar-img"
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=6366f1&color=fff&size=200`; }}
            />
          </div>
          <div className="card-header-info">
            <h3 className="card-name card-name--lg">{profile.name}</h3>
            {profile.location && (
              <p className="card-location">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {profile.location}
              </p>
            )}
            <p className="card-email">{profile.email}</p>
          </div>
        </div>

        <p className="card-bio">{profile.bio}</p>

        {profile.skills.length > 0 && (
          <div className="card-skills">
            <p className="skills-label">Skills</p>
            <div className="skills-grid">
              {profile.skills.map((skill, i) => (
                <span key={i} className="skill-tag">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {Object.values(profile.socialLinks).some(Boolean) && (
          <div className="card-social card-social--full">
            {profile.socialLinks.github && (
              <a href={profile.socialLinks.github} className="social-link" target="_blank" rel="noreferrer">
                <GitHubIcon /> GitHub
              </a>
            )}
            {profile.socialLinks.linkedin && (
              <a href={profile.socialLinks.linkedin} className="social-link" target="_blank" rel="noreferrer">
                <LinkedInIcon /> LinkedIn
              </a>
            )}
            {profile.socialLinks.twitter && (
              <a href={profile.socialLinks.twitter} className="social-link" target="_blank" rel="noreferrer">
                <TwitterIcon /> Twitter
              </a>
            )}
            {profile.socialLinks.portfolio && (
              <a href={profile.socialLinks.portfolio} className="social-link" target="_blank" rel="noreferrer">
                <GlobeIcon /> Portfolio
              </a>
            )}
          </div>
        )}

        <div className="card-footer">
          <span className="card-views">👁 {profile.views} view{profile.views !== 1 ? "s" : ""}</span>
          <span className="card-date">
            {new Date(profile.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="card-actions">
        <button onClick={handleCopyProfile} className="btn btn--secondary">
          {copied ? "✓ Copied!" : "Copy Profile"}
        </button>
        <button onClick={handleDownloadImage} className="btn btn--secondary">
          Download Image
        </button>
        <button onClick={handleDownloadPDF} className="btn btn--secondary">
          Download PDF
        </button>
        <button onClick={onReset} className="btn btn--primary">
          Create New Profile
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE FORM COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const ProfileForm = ({ onSubmit, loading, savedDraft, onDraftChange, onClearDraft }) => {
  const [formData, setFormData] = useState(savedDraft || INITIAL_FORM);
  const [errors, setErrors]     = useState({});
  const [touched, setTouched]   = useState({});

  // Keep parent informed of changes (for live preview + localStorage)
  useEffect(() => {
    onDraftChange(formData);
  }, [formData, onDraftChange]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("socialLinks.")) {
      const key = name.split(".")[1];
      setFormData((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    // Clear the error for this field as soon as the user types
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    // Validate the single field on blur
    let fieldError = null;
    if (name === "name") fieldError = validators.name(value);
    else if (name === "bio") fieldError = validators.bio(value);
    else if (name === "email") fieldError = validators.email(value);
    else if (name === "imageUrl") fieldError = validators.imageUrl(value);
    else if (name === "location") fieldError = validators.location(value);
    else if (name.startsWith("socialLinks.")) {
      const label = name.split(".")[1];
      fieldError = validators.socialUrl(label.charAt(0).toUpperCase() + label.slice(1))(value);
    }
    if (fieldError) setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched (show all errors)
    setTouched({
      name: true, bio: true, email: true, imageUrl: true,
      location: true, "socialLinks.github": true,
      "socialLinks.linkedin": true, "socialLinks.twitter": true,
      "socialLinks.portfolio": true,
    });

    // Full validation before sending
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix the errors before submitting.");
      return;
    }

    // Prepare payload: convert skills string → array
    const payload = {
      ...formData,
      skills: formData.skills
        ? formData.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    };

    const success = await onSubmit(payload);
    if (success) {
      // Reset form after successful submission
      setFormData(INITIAL_FORM);
      setErrors({});
      setTouched({});
      onClearDraft();
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
    onClearDraft();
    toast("Form cleared", { icon: "🗑️" });
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form" noValidate>
      <div className="form-section">
        <h3 className="form-section-title">Personal Information</h3>
        <FormInput label="Full Name" name="name" value={formData.name}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.name ? errors.name : null}
          placeholder="e.g. Aarav Sharma" required maxLength={60} />
        <FormInput label="Bio" name="bio" type="textarea" value={formData.bio}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.bio ? errors.bio : null}
          placeholder="Tell the world about yourself..." required maxLength={300} />
        <FormInput label="Email" name="email" type="email" value={formData.email}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.email ? errors.email : null}
          placeholder="you@example.com" required />
        <FormInput label="Location" name="location" value={formData.location}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.location ? errors.location : null}
          placeholder="Hyderabad, India" />
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Profile Image</h3>
        <FormInput label="Image URL" name="imageUrl" type="url" value={formData.imageUrl}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.imageUrl ? errors.imageUrl : null}
          placeholder="https://example.com/your-photo.jpg"
          hint="Leave blank to use an auto-generated avatar" />
        {formData.imageUrl && !errors.imageUrl && (
          <div className="image-preview-thumb">
            <img src={formData.imageUrl} alt="Preview"
              onError={(e) => { e.target.style.display = "none"; }} />
          </div>
        )}
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Skills</h3>
        <FormInput label="Skills" name="skills" value={formData.skills}
          onChange={handleChange} onBlur={handleBlur}
          error={touched.skills ? errors.skills : null}
          placeholder="React, Node.js, MongoDB, Python..."
          hint="Separate skills with commas (max 20)" />
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Social Links</h3>
        <div className="social-inputs-grid">
          {["github", "linkedin", "twitter", "portfolio"].map((platform) => (
            <FormInput key={platform}
              label={platform.charAt(0).toUpperCase() + platform.slice(1)}
              name={`socialLinks.${platform}`}
              type="url"
              value={formData.socialLinks[platform]}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched[`socialLinks.${platform}`] ? errors[`socialLinks.${platform}`] : null}
              placeholder={
                platform === "github" ? "https://github.com/username" :
                platform === "linkedin" ? "https://linkedin.com/in/username" :
                platform === "twitter" ? "https://twitter.com/username" :
                "https://yourportfolio.com"
              }
            />
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={handleReset} className="btn btn--ghost">
          Clear Form
        </button>
        <button type="submit" className="btn btn--primary btn--submit" disabled={loading}>
          {loading ? (
            <span className="btn-loader">
              <span className="spinner" /> Generating...
            </span>
          ) : (
            "Generate Profile Card →"
          )}
        </button>
      </div>
    </form>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE HISTORY PANEL
// ─────────────────────────────────────────────────────────────────────────────
const ProfileHistory = ({ profiles, onDelete, loading }) => {
  if (loading) return (
    <div className="history-section">
      <h2 className="section-title">Saved Profiles</h2>
      <div className="history-grid">
        {[1,2,3].map(i => <div key={i} className="history-card-skeleton" />)}
      </div>
    </div>
  );

  if (!profiles.length) return null;

  return (
    <div className="history-section">
      <h2 className="section-title">
        Saved Profiles <span className="badge">{profiles.length}</span>
      </h2>
      <div className="history-grid">
        {profiles.map((p) => (
          <div key={p.id} className="history-card">
            <img
              src={p.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6366f1&color=fff&size=64`}
              alt={p.name} className="history-avatar"
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6366f1&color=fff&size=64`; }}
            />
            <div className="history-info">
              <p className="history-name">{p.name}</p>
              <p className="history-email">{p.email}</p>
              <p className="history-skills">
                {p.skills.slice(0, 3).join(" · ") || "No skills listed"}
              </p>
            </div>
            <button onClick={() => onDelete(p.id)} className="history-delete" title="Delete profile">
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SVG ICON COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
const GitHubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);
const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);
const TwitterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);
const GlobeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// SERVER STATUS BADGE
// ─────────────────────────────────────────────────────────────────────────────
const ServerStatus = () => {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    profileAPI.health()
      .then(() => setStatus("online"))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <div className={`server-status server-status--${status}`}>
      <span className="status-dot" />
      API {status === "checking" ? "connecting..." : status === "online" ? "online" : "offline"}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const App = () => {
  // Persisted form draft survives page refresh
  const [formDraft, setFormDraft, clearFormDraft] = useLocalStorage(
    "pcg-form-draft", INITIAL_FORM
  );

  const [generatedProfile, setGeneratedProfile] = useState(null);
  const [profiles, setProfiles]                 = useState([]);
  const [loading, setLoading]                   = useState(false);
  const [historyLoading, setHistoryLoading]     = useState(true);

  // Ref used for PDF/image capture of the profile card
  const cardRef = useRef(null);

  // Fetch all saved profiles on mount
  useEffect(() => {
    (async () => {
      try {
        const { data } = await profileAPI.getAll();
        if (data.success) setProfiles(data.data);
      } catch {
        // Silently fail — backend may not be running yet
      } finally {
        setHistoryLoading(false);
      }
    })();
  }, []);

  /**
   * handleSubmit — called by ProfileForm
   * Sends data to backend, gets formatted profile card back
   */
  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await profileAPI.create(formData);
      if (data.success) {
        setGeneratedProfile(data.data);
        setProfiles((prev) => [data.data, ...prev]);
        toast.success(data.message || "Profile created! 🎉", { icon: "✨" });
        // Smooth scroll to the generated card
        setTimeout(() => {
          document.getElementById("generated-card")?.scrollIntoView({ behavior: "smooth" });
        }, 300);
        return true;
      }
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        toast.error(apiErrors.map((e) => e.message).join(" | "), { duration: 6000 });
      } else {
        toast.error(err.response?.data?.message || err.message || "Something went wrong", { duration: 5000 });
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProfile = async (id) => {
    try {
      await profileAPI.delete(id);
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      if (generatedProfile?.id === id) setGeneratedProfile(null);
      toast.success("Profile deleted.");
    } catch {
      toast.error("Could not delete profile");
    }
  };

  const handleReset = () => {
    setGeneratedProfile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Global toast notification container */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: "toast-custom",
          style: {
            background: "#1a1a24",
            color: "#e2e8f0",
            border: "1px solid #2d2d3d",
            borderRadius: "12px",
            fontSize: "0.875rem",
          },
        }}
      />

      <div className="app">
        {/* ── HEADER ─────────────────────────────────── */}
        <header className="app-header">
          <div className="header-inner">
            <div className="header-brand">
              <div className="brand-logo">✦</div>
              <div>
                <h1 className="brand-title">ProfileForge</h1>
                <p className="brand-tagline">Advanced Profile Card Generator</p>
              </div>
            </div>
            <ServerStatus />
          </div>
        </header>

        {/* ── HERO ───────────────────────────────────── */}
        <section className="hero">
          <div className="hero-inner">
            <span className="hero-eyebrow">Full-Stack React + Node.js Project</span>
            <h2 className="hero-title">
              Build Your <span className="gradient-text">Developer Profile</span>
            </h2>
            <p className="hero-subtitle">
              Fill in the form, see a live preview, and generate a beautiful profile card
              powered by a REST API — instantly.
            </p>
          </div>
        </section>

        {/* ── MAIN CONTENT ───────────────────────────── */}
        <main className="app-main">
          <div className="app-container">

            {!generatedProfile ? (
              /* ── FORM + LIVE PREVIEW layout ──────── */
              <div className="editor-layout">
                <div className="editor-form-panel">
                  <div className="section-header">
                    <h2 className="section-title">Create Profile</h2>
                    <p className="section-subtitle">
                      {formDraft.name
                        ? `Draft saved for "${formDraft.name}" ✓`
                        : "Form auto-saves as you type"}
                    </p>
                  </div>
                  <ProfileForm
                    onSubmit={handleSubmit}
                    loading={loading}
                    savedDraft={formDraft}
                    onDraftChange={setFormDraft}
                    onClearDraft={clearFormDraft}
                  />
                </div>
                <div className="editor-preview-panel">
                  <LivePreview formData={formDraft} />
                </div>
              </div>
            ) : (
              /* ── GENERATED CARD ───────────────────── */
              <div id="generated-card">
                <ProfileCard
                  profile={generatedProfile}
                  onReset={handleReset}
                  cardRef={cardRef}
                />
              </div>
            )}

            {/* ── PROFILE HISTORY ─────────────────── */}
            <ProfileHistory
              profiles={profiles}
              onDelete={handleDeleteProfile}
              loading={historyLoading}
            />
          </div>
        </main>

        {/* ── FOOTER ─────────────────────────────────── */}
        <footer className="app-footer">
          <p>Built with React · Node.js · Express · MongoDB</p>
          <p className="footer-sub">Advanced Internship Project · Industry-Grade Architecture</p>
        </footer>
      </div>
    </>
  );
};

export default App;
