import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Edit3,
  LoaderCircle,
  RotateCw,
  Save,
  UserRound,
  X,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const EMPTY_FORM = {
  fullName: "",
  registerNumber: "",
  department: "",
  cgpa: "",
  graduationYear: "",
  activeBacklogs: "",
  skills: "",
};

function profileToForm(profile) {
  return {
    fullName: profile.fullName || "",
    registerNumber: profile.registerNumber || "",
    department: profile.department || "",
    cgpa: profile.cgpa ?? "",
    graduationYear: profile.graduationYear ?? "",
    activeBacklogs: profile.activeBacklogs ?? "",
    skills: Array.isArray(profile.skills) ? profile.skills.join(", ") : "",
  };
}

function isProfileMissing(error) {
  const data = error.response?.data;
  const details = [
    typeof data === "string" ? data : "",
    data?.message || "",
    data?.error || "",
  ]
    .join(" ")
    .toLowerCase();

  return (
    error.response?.status === 404 ||
    details.includes("student profile not found")
  );
}

function getErrorMessage(error, action) {
  const data = error.response?.data;

  if (typeof data === "string" && data) return data;
  if (data?.message) return data.message;
  if (error.response?.status >= 500) {
    return action === "load"
      ? "The server couldn't load your profile. Please retry."
      : "The server couldn't save your profile. If a profile already exists, retry loading it to edit.";
  }

  return (
    data?.error ||
    error.message ||
    "Unable to complete the profile request."
  );
}

function Profile() {
  const { updateName } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const requestProfile = useCallback(async () => {
    try {
      const response = await api.get("/student/profile");
      return { profile: response.data };
    } catch (error) {
      return { error };
    }
  }, []);

  const applyProfileResult = useCallback((result) => {
    if (result.error) {
      if (isProfileMissing(result.error)) {
        setProfile(null);
        setForm(EMPTY_FORM);
        setIsEditing(false);
        setIsCreating(true);
        setLoadError("");
      } else {
        setLoadError(getErrorMessage(result.error, "load"));
      }
      return;
    }

    setProfile(result.profile);
    setForm(profileToForm(result.profile));
    updateName(result.profile.fullName);
    setIsEditing(false);
    setIsCreating(false);
    setLoadError("");
  }, [updateName]);

  useEffect(() => {
    let active = true;

    requestProfile()
      .then((result) => {
        if (active) applyProfileResult(result);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyProfileResult, requestProfile]);

  async function retryLoadProfile() {
    setLoading(true);
    setLoadError("");
    setSuccessMessage("");

    try {
      applyProfileResult(await requestProfile());
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];
      return updated;
    });
    setSubmitError("");
  }

  function startCreate() {
    setForm(EMPTY_FORM);
    setIsCreating(true);
    setIsEditing(false);
    setLoadError("");
    setSubmitError("");
    setFieldErrors({});
  }

  function startEdit() {
    setForm(profileToForm(profile));
    setIsEditing(true);
    setSubmitError("");
    setFieldErrors({});
  }

  function cancelEdit() {
    setForm(profile ? profileToForm(profile) : EMPTY_FORM);
    setIsEditing(false);
    setIsCreating(false);
    setSubmitError("");
    setFieldErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setSubmitError("");
    setFieldErrors({});

    const payload = {
      fullName: form.fullName.trim(),
      registerNumber: form.registerNumber.trim(),
      department: form.department.trim(),
      cgpa: Number(form.cgpa),
      graduationYear: Number(form.graduationYear),
      activeBacklogs: Number(form.activeBacklogs),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    try {
      const response = isCreating
        ? await api.post("/student/profile", payload)
        : await api.put("/student/profile", payload);

      setProfile(response.data);
      setForm(profileToForm(response.data));
      updateName(response.data.fullName);
      setIsCreating(false);
      setIsEditing(false);
      setSuccessMessage(
        isCreating
          ? "Your profile has been created and saved."
          : "Your profile changes have been saved."
      );
    } catch (error) {
      const validationMessages = error.response?.data?.messages;
      if (validationMessages && typeof validationMessages === "object") {
        setFieldErrors(validationMessages);
        setSubmitError("Please correct the highlighted fields.");
      } else {
        setSubmitError(getErrorMessage(error, "save"));
      }
    } finally {
      setSaving(false);
    }
  }

  const formVisible = isCreating || isEditing;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Topbar currentPage="My profile" />
        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">STUDENT PROFILE</p>
              <h1>Your profile</h1>
              <p className="subtitle">
                Keep your academic details current for placement eligibility.
              </p>
            </div>
          </section>

          {loading && (
            <div className="profile-state" role="status">
              <LoaderCircle size={20} className="profile-spinner" />
              Loading your profile...
            </div>
          )}

          {!loading && loadError && (
            <section className="profile-state profile-state-error" role="alert">
              <p>We couldn&apos;t load your saved profile: {loadError}</p>
              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-button profile-button-secondary"
                  onClick={retryLoadProfile}
                >
                  <RotateCw size={16} />
                  Retry
                </button>
                <button
                  type="button"
                  className="profile-button"
                  onClick={startCreate}
                >
                  Set up profile
                </button>
              </div>
            </section>
          )}

          {!loading && !loadError && successMessage && (
            <div className="auth-success profile-notice" role="status">
              <Check size={16} />
              {successMessage}
            </div>
          )}

          {!loading && !loadError && profile && !formVisible && (
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-title">
                  <span className="profile-icon">
                    <UserRound size={20} />
                  </span>
                  <div>
                    <h2>{profile.fullName}</h2>
                    <p>{profile.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="profile-button"
                  onClick={startEdit}
                >
                  <Edit3 size={16} />
                  Edit profile
                </button>
              </div>

              <div className="profile-details-grid">
                <ProfileDetail label="Register number" value={profile.registerNumber} />
                <ProfileDetail label="Department" value={profile.department} />
                <ProfileDetail label="CGPA" value={profile.cgpa} />
                <ProfileDetail
                  label="Graduation year"
                  value={profile.graduationYear}
                />
                <ProfileDetail
                  label="Active backlogs"
                  value={profile.activeBacklogs}
                />
              </div>

              <div className="profile-skills">
                <h3>Skills</h3>
                {profile.skills?.length ? (
                  <div className="skill-list">
                    {profile.skills.map((skill) => (
                      <span className="skill-tag" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="profile-muted">No skills added yet.</p>
                )}
              </div>
            </section>
          )}

          {!loading && !loadError && !profile && !formVisible && (
            <section className="profile-state">
              <UserRound size={22} />
              <h2>No profile saved yet</h2>
              <p>Add your academic details to support eligibility checks.</p>
              <button
                type="button"
                className="profile-button"
                onClick={startCreate}
              >
                Set up profile
              </button>
            </section>
          )}

          {!loading && formVisible && (
            <section className="profile-card">
              <div className="profile-card-heading">
                <div>
                  <h2>{isCreating ? "Create your profile" : "Edit your profile"}</h2>
                  <p className="profile-muted">
                    Academic details are used by the backend eligibility checks.
                  </p>
                </div>
              </div>

              {submitError && (
                <div className="auth-error" role="alert">
                  {submitError}
                </div>
              )}

              <form className="profile-form" onSubmit={handleSubmit}>
                <div className="profile-form-grid">
                  <ProfileInput
                    label="Full name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    error={fieldErrors.fullName}
                    required
                  />
                  <ProfileInput
                    label="Register number"
                    name="registerNumber"
                    value={form.registerNumber}
                    onChange={handleChange}
                    error={fieldErrors.registerNumber}
                    required
                  />
                  <ProfileInput
                    label="Department"
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    error={fieldErrors.department}
                    required
                  />
                  <ProfileInput
                    label="CGPA"
                    name="cgpa"
                    type="number"
                    min="0"
                    max="10"
                    step="any"
                    value={form.cgpa}
                    onChange={handleChange}
                    error={fieldErrors.cgpa}
                    required
                  />
                  <ProfileInput
                    label="Graduation year"
                    name="graduationYear"
                    type="number"
                    min="2020"
                    step="1"
                    value={form.graduationYear}
                    onChange={handleChange}
                    error={fieldErrors.graduationYear}
                    required
                  />
                  <ProfileInput
                    label="Active backlogs"
                    name="activeBacklogs"
                    type="number"
                    min="0"
                    step="1"
                    value={form.activeBacklogs}
                    onChange={handleChange}
                    error={fieldErrors.activeBacklogs}
                    required
                  />
                  <label className="profile-field profile-field-wide">
                    <span>Skills <span className="profile-optional">Optional</span></span>
                    <textarea
                      name="skills"
                      value={form.skills}
                      onChange={handleChange}
                      placeholder="Java, Spring Boot, SQL"
                      rows="3"
                    />
                    <span className="profile-field-hint">
                      Separate skills with commas.
                    </span>
                  </label>
                </div>

                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-button profile-button-secondary"
                    onClick={cancelEdit}
                    disabled={saving}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="profile-button"
                    disabled={saving}
                  >
                    {saving ? (
                      <LoaderCircle size={16} className="profile-spinner" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? "Saving..." : "Save profile"}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function ProfileDetail({ label, value }) {
  return (
    <div className="profile-detail">
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );
}

function ProfileInput({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  min,
  max,
  step,
  required = false,
}) {
  return (
    <label className="profile-field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
      />
      {error && <span className="profile-field-error">{error}</span>}
    </label>
  );
}

export default Profile;
