import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  LoaderCircle,
  Plus,
  RotateCw,
  UsersRound,
  X,
} from "lucide-react";
import api from "../api/client";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const APPLICATION_STATUSES = [
  "APPLIED",
  "SHORTLISTED",
  "SELECTED",
  "REJECTED",
];

const EMPTY_JOB_FORM = {
  title: "",
  description: "",
  minimumCgpa: "",
  maximumBacklogs: "",
  applicationDeadline: "",
  companyId: "",
  eligibleGraduationYear: "",
  requiredSkills: "",
  allowedDepartments: "",
};

const EMPTY_COMPANY_FORM = {
  name: "",
  location: "",
  website: "",
};

function getErrorMessage(error, fallback) {
  const data = error.response?.data;
  if (typeof data === "string" && data) return data;

  return data?.message || data?.error || error.message || fallback;
}

function formatApplicationDate(value) {
  if (!value) return "Date not provided";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function Admin() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [companiesError, setCompaniesError] = useState("");
  const [applicationsError, setApplicationsError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);
  const [createJobOpen, setCreateJobOpen] = useState(false);
  const [createCompanyOpen, setCreateCompanyOpen] = useState(false);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [companyForm, setCompanyForm] = useState(EMPTY_COMPANY_FORM);
  const [creatingJob, setCreatingJob] = useState(false);
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const requestJobs = useCallback(async () => {
    try {
      const response = await api.get("/jobs");
      if (!Array.isArray(response.data)) {
        throw new Error("The jobs endpoint returned an unexpected response.");
      }

      return { data: response.data };
    } catch (error) {
      return { error };
    }
  }, []);

  const applyJobsResult = useCallback((result) => {
    if (result.error) {
      setJobsError(getErrorMessage(result.error, "Unable to load jobs."));
      return;
    }

    setJobs(result.data);
    setJobsError("");
    setSelectedJobId((current) =>
      result.data.some((job) => job.id === current)
        ? current
        : result.data[0]?.id ?? null
    );
  }, []);

  useEffect(() => {
    let active = true;

    requestJobs()
      .then((result) => {
        if (active) applyJobsResult(result);
      })
      .finally(() => {
        if (active) setJobsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyJobsResult, requestJobs]);

  const requestCompanies = useCallback(async () => {
    try {
      const response = await api.get("/companies");
      if (!Array.isArray(response.data)) {
        throw new Error(
          "The companies endpoint returned an unexpected response."
        );
      }
      return { data: response.data };
    } catch (error) {
      return { error };
    }
  }, []);

  const applyCompaniesResult = useCallback((result) => {
    if (result.error) {
      setCompaniesError(
        getErrorMessage(result.error, "Unable to load companies.")
      );
      return;
    }

    setCompanies(result.data);
    setCompaniesError("");
  }, []);

  useEffect(() => {
    let active = true;

    requestCompanies()
      .then((result) => {
        if (active) applyCompaniesResult(result);
      })
      .finally(() => {
        if (active) setCompaniesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyCompaniesResult, requestCompanies]);

  async function retryJobs() {
    setJobsLoading(true);
    setJobsError("");

    try {
      applyJobsResult(await requestJobs());
    } finally {
      setJobsLoading(false);
    }
  }

  async function retryCompanies() {
    setCompaniesLoading(true);
    setCompaniesError("");

    try {
      applyCompaniesResult(await requestCompanies());
    } finally {
      setCompaniesLoading(false);
    }
  }

  const requestApplications = useCallback(async (jobId) => {
    if (!jobId) {
      return { data: [] };
    }

    try {
      const response = await api.get(`/admin/applications/job/${jobId}`);
      if (!Array.isArray(response.data)) {
        throw new Error(
          "The application endpoint returned an unexpected response."
        );
      }
      return { data: response.data };
    } catch (error) {
      return { error };
    }
  }, []);

  const applyApplicationsResult = useCallback((result) => {
    if (result.error) {
      setApplications([]);
      setApplicationsError(
        getErrorMessage(result.error, "Unable to load applications for this job.")
      );
      return;
    }

    setApplications(result.data);
    setApplicationsError("");
  }, []);

  useEffect(() => {
    let active = true;

    requestApplications(selectedJobId)
      .then((result) => {
        if (active) applyApplicationsResult(result);
      })
      .finally(() => {
        if (active) setApplicationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyApplicationsResult, requestApplications, selectedJobId]);

  async function retryApplications() {
    setApplicationsLoading(true);
    setApplicationsError("");
    setStatusError("");
    setStatusSuccess("");

    try {
      applyApplicationsResult(await requestApplications(selectedJobId));
    } finally {
      setApplicationsLoading(false);
    }
  }

  async function updateStatus(applicationId, status) {
    setUpdatingApplicationId(applicationId);
    setStatusError("");
    setStatusSuccess("");

    try {
      const response = await api.put(
        `/admin/applications/${applicationId}/status`,
        { status }
      );
      const updatedApplication = response.data;

      setApplications((current) =>
        current.map((application) =>
          application.applicationId === applicationId
            ? { ...application, ...updatedApplication }
            : application
        )
      );
      setStatusSuccess(
        `Application status updated to ${updatedApplication.status || status}.`
      );
    } catch (error) {
      setStatusError(
        getErrorMessage(error, "Unable to update this application status.")
      );
    } finally {
      setUpdatingApplicationId(null);
    }
  }

  function openCreateJob() {
    setJobForm({
      ...EMPTY_JOB_FORM,
      companyId: companies[0]?.id ? String(companies[0].id) : "",
    });
    setCreateJobOpen(true);
    setCreateCompanyOpen(false);
    setCreateError("");
    setCreateSuccess("");
  }

  function handleJobFormChange(event) {
    const { name, value } = event.target;
    setJobForm((current) => ({ ...current, [name]: value }));
    setCreateError("");
  }

  function handleCompanyFormChange(event) {
    const { name, value } = event.target;
    setCompanyForm((current) => ({ ...current, [name]: value }));
    setCreateError("");
  }

  async function createCompany(event) {
    event.preventDefault();
    setCreatingCompany(true);
    setCreateError("");
    setCreateSuccess("");

    try {
      const response = await api.post("/companies", {
        name: companyForm.name.trim(),
        location: companyForm.location.trim(),
        website: companyForm.website.trim(),
      });
      const company = response.data;

      setCompanies((current) => [...current, company]);
      setJobForm((current) => ({
        ...current,
        companyId: String(company.id),
      }));
      setCompanyForm(EMPTY_COMPANY_FORM);
      setCreateCompanyOpen(false);
      setCreateSuccess(`${company.name} was added.`);
    } catch (error) {
      setCreateError(
        getErrorMessage(error, "Unable to create this company.")
      );
    } finally {
      setCreatingCompany(false);
    }
  }

  async function createJob(event) {
    event.preventDefault();
    setCreatingJob(true);
    setCreateError("");
    setCreateSuccess("");

    const payload = {
      title: jobForm.title.trim(),
      description: jobForm.description.trim(),
      minimumCgpa: Number(jobForm.minimumCgpa),
      maximumBacklogs: Number(jobForm.maximumBacklogs),
      applicationDeadline: jobForm.applicationDeadline,
      companyId: Number(jobForm.companyId),
      eligibleGraduationYear: Number(jobForm.eligibleGraduationYear),
      requiredSkills: jobForm.requiredSkills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      allowedDepartments: jobForm.allowedDepartments
        .split(",")
        .map((department) => department.trim())
        .filter(Boolean),
    };

    try {
      const response = await api.post("/jobs", payload);
      const createdJob = response.data;

      setJobs((current) => [...current, createdJob]);
      setSelectedJobId(createdJob.id);
      setCreateJobOpen(false);
      setCreateSuccess(`${createdJob.title} was created.`);
    } catch (error) {
      setCreateError(getErrorMessage(error, "Unable to create this job."));
    } finally {
      setCreatingJob(false);
    }
  }

  const selectedJob = jobs.find((job) => job.id === selectedJobId);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Topbar currentPage="Admin workspace" />
        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">ADMINISTRATION</p>
              <h1>Application management</h1>
              <p className="subtitle">
                Review students by job and update their application status.
              </p>
            </div>
            <button
              type="button"
              className="profile-button"
              onClick={openCreateJob}
            >
              <Plus size={15} />
              Create job
            </button>
          </section>

          {createSuccess && (
            <div className="auth-success admin-feedback" role="status">
              <Check size={15} />
              {createSuccess}
            </div>
          )}

          {createJobOpen && (
            <section className="profile-card admin-create-panel">
              <div className="profile-card-heading">
                <div>
                  <h2>Create a job</h2>
                  <p className="profile-muted">
                    The job is saved through the existing backend API.
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close create job form"
                  onClick={() => setCreateJobOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              {createError && (
                <div className="auth-error" role="alert">
                  {createError}
                </div>
              )}

              {companiesLoading && (
                <div className="profile-state" role="status">
                  <LoaderCircle size={18} className="profile-spinner" />
                  Loading companies...
                </div>
              )}

              {!companiesLoading && companiesError && (
                <div className="admin-error-state">
                  <div className="auth-error" role="alert">
                    {companiesError}
                  </div>
                  <button
                    type="button"
                    className="profile-button profile-button-secondary"
                    onClick={retryCompanies}
                  >
                    <RotateCw size={15} />
                    Retry companies
                  </button>
                </div>
              )}

              {!companiesLoading && !companiesError && companies.length === 0 && (
                <div className="admin-company-empty">
                  <p>No companies exist yet. Add one before creating a job.</p>
                  <button
                    type="button"
                    className="profile-button profile-button-secondary"
                    onClick={() => setCreateCompanyOpen(true)}
                  >
                    <Plus size={15} />
                    Create company
                  </button>
                </div>
              )}

              {createCompanyOpen && (
                <form className="admin-company-form" onSubmit={createCompany}>
                  <div className="profile-form-grid">
                    <label className="profile-field">
                      <span>Company name</span>
                      <input
                        name="name"
                        value={companyForm.name}
                        onChange={handleCompanyFormChange}
                        required
                      />
                    </label>
                    <label className="profile-field">
                      <span>Location</span>
                      <input
                        name="location"
                        value={companyForm.location}
                        onChange={handleCompanyFormChange}
                        required
                      />
                    </label>
                    <label className="profile-field profile-field-wide">
                      <span>Website</span>
                      <input
                        name="website"
                        type="url"
                        value={companyForm.website}
                        onChange={handleCompanyFormChange}
                        required
                      />
                    </label>
                  </div>
                  <div className="profile-actions">
                    <button
                      type="button"
                      className="profile-button profile-button-secondary"
                      onClick={() => setCreateCompanyOpen(false)}
                      disabled={creatingCompany}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="profile-button"
                      disabled={creatingCompany}
                    >
                      {creatingCompany ? "Creating..." : "Create company"}
                    </button>
                  </div>
                </form>
              )}

              {!companiesLoading &&
                !companiesError &&
                companies.length > 0 &&
                !createCompanyOpen && (
                  <>
                    <div className="admin-company-action">
                      <p>
                        Creating a job for a different company?
                      </p>
                      <button
                        type="button"
                        className="profile-button profile-button-secondary"
                        onClick={() => setCreateCompanyOpen(true)}
                      >
                        <Plus size={15} />
                        Create company
                      </button>
                    </div>
                    <form className="profile-form" onSubmit={createJob}>
                    <div className="profile-form-grid">
                      <label className="profile-field profile-field-wide">
                        <span>Company</span>
                        <select
                          name="companyId"
                          value={jobForm.companyId}
                          onChange={handleJobFormChange}
                          required
                        >
                          <option value="">Select a company</option>
                          {companies.map((company) => (
                            <option key={company.id} value={company.id}>
                              {company.name} — {company.location}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="profile-field profile-field-wide">
                        <span>Job title</span>
                        <input
                          name="title"
                          value={jobForm.title}
                          onChange={handleJobFormChange}
                          required
                        />
                      </label>
                      <label className="profile-field profile-field-wide">
                        <span>Description</span>
                        <textarea
                          name="description"
                          value={jobForm.description}
                          onChange={handleJobFormChange}
                          rows="4"
                          required
                        />
                      </label>
                      <label className="profile-field">
                        <span>Minimum CGPA</span>
                        <input
                          name="minimumCgpa"
                          type="number"
                          min="0"
                          max="10"
                          step="any"
                          value={jobForm.minimumCgpa}
                          onChange={handleJobFormChange}
                          required
                        />
                      </label>
                      <label className="profile-field">
                        <span>Maximum active backlogs</span>
                        <input
                          name="maximumBacklogs"
                          type="number"
                          min="0"
                          step="1"
                          value={jobForm.maximumBacklogs}
                          onChange={handleJobFormChange}
                          required
                        />
                      </label>
                      <label className="profile-field">
                        <span>Application deadline</span>
                        <input
                          name="applicationDeadline"
                          type="date"
                          value={jobForm.applicationDeadline}
                          onChange={handleJobFormChange}
                          required
                        />
                      </label>
                      <label className="profile-field">
                        <span>Eligible graduation year</span>
                        <input
                          name="eligibleGraduationYear"
                          type="number"
                          min="2020"
                          step="1"
                          value={jobForm.eligibleGraduationYear}
                          onChange={handleJobFormChange}
                          required
                        />
                      </label>
                      <label className="profile-field profile-field-wide">
                        <span>Required skills</span>
                        <input
                          name="requiredSkills"
                          value={jobForm.requiredSkills}
                          onChange={handleJobFormChange}
                          placeholder="Java, Spring Boot, SQL"
                        />
                      </label>
                      <label className="profile-field profile-field-wide">
                        <span>Allowed departments</span>
                        <input
                          name="allowedDepartments"
                          value={jobForm.allowedDepartments}
                          onChange={handleJobFormChange}
                          placeholder="CSE, AI&DS, IT"
                        />
                      </label>
                    </div>
                    <div className="profile-actions">
                      <button
                        type="button"
                        className="profile-button profile-button-secondary"
                        onClick={() => setCreateJobOpen(false)}
                        disabled={creatingJob}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="profile-button"
                        disabled={creatingJob}
                      >
                        {creatingJob ? "Creating..." : "Create job"}
                      </button>
                    </div>
                    </form>
                  </>
                )}
            </section>
          )}

          {jobsLoading && (
            <div className="profile-state" role="status">
              <LoaderCircle size={20} className="profile-spinner" />
              Loading available jobs...
            </div>
          )}

          {!jobsLoading && jobsError && (
            <section className="profile-state profile-state-error" role="alert">
              <p>{jobsError}</p>
              <button
                type="button"
                className="profile-button profile-button-secondary"
                onClick={retryJobs}
              >
                <RotateCw size={15} />
                Retry
              </button>
            </section>
          )}

          {!jobsLoading && !jobsError && jobs.length === 0 && (
            <div className="empty-state">
              <BriefcaseBusiness size={23} />
              <h3>No jobs available</h3>
              <p>There are no jobs to review yet.</p>
            </div>
          )}

          {!jobsLoading && !jobsError && jobs.length > 0 && (
            <section className="admin-layout">
              <aside className="admin-job-list" aria-label="Available jobs">
                <div className="admin-list-heading">
                  <h2>Jobs</h2>
                  <span>{jobs.length}</span>
                </div>
                {jobs.map((job) => (
                  <button
                    type="button"
                    key={job.id}
                    className={`admin-job-button ${
                      job.id === selectedJobId ? "active" : ""
                    }`}
                    onClick={() => setSelectedJobId(job.id)}
                  >
                    <span className="admin-job-company">
                      {job.company?.name || "Company"}
                    </span>
                    <strong>{job.title}</strong>
                    <span>{job.company?.location || "Location not specified"}</span>
                  </button>
                ))}
              </aside>

              <section className="admin-applications">
                <div className="admin-applications-heading">
                  <div>
                    <p className="eyebrow">SELECTED JOB</p>
                    <h2>{selectedJob?.title || "Applications"}</h2>
                    <p>
                      {selectedJob?.company?.name || "Company"}
                      {selectedJob?.applicationDeadline
                        ? ` · Deadline ${selectedJob.applicationDeadline}`
                        : ""}
                    </p>
                  </div>
                  {!applicationsLoading && !applicationsError && (
                    <span className="admin-count">
                      {applications.length}{" "}
                      {applications.length === 1 ? "application" : "applications"}
                    </span>
                  )}
                </div>

                {statusSuccess && (
                  <div className="auth-success admin-feedback" role="status">
                    <Check size={15} />
                    {statusSuccess}
                  </div>
                )}
                {statusError && (
                  <div className="auth-error admin-feedback" role="alert">
                    {statusError}
                  </div>
                )}

                {applicationsLoading && (
                  <div className="empty-state" role="status">
                    <LoaderCircle size={22} className="profile-spinner" />
                    <p>Loading applications...</p>
                  </div>
                )}

                {!applicationsLoading && applicationsError && (
                  <div className="admin-error-state">
                    <div className="auth-error" role="alert">
                      {applicationsError}
                    </div>
                    <button
                      type="button"
                      className="profile-button profile-button-secondary"
                      onClick={retryApplications}
                    >
                      <RotateCw size={15} />
                      Retry
                    </button>
                  </div>
                )}

                {!applicationsLoading &&
                  !applicationsError &&
                  applications.length === 0 && (
                    <div className="empty-state">
                      <UsersRound size={23} />
                      <h3>No applications for this job</h3>
                      <p>Student applications will appear here.</p>
                    </div>
                  )}

                {!applicationsLoading &&
                  !applicationsError &&
                  applications.map((application) => (
                    <article
                      className="admin-application-card"
                      key={application.applicationId}
                    >
                      <div className="admin-student">
                        <div className="avatar admin-avatar">
                          {application.studentName
                            ?.split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase() || "ST"}
                        </div>
                        <div>
                          <h3>{application.studentName}</h3>
                          <p>{application.email}</p>
                        </div>
                      </div>

                      <dl className="admin-student-details">
                        <div>
                          <dt>Register number</dt>
                          <dd>{application.registerNumber}</dd>
                        </div>
                        <div>
                          <dt>Department</dt>
                          <dd>{application.department}</dd>
                        </div>
                        <div>
                          <dt>CGPA</dt>
                          <dd>{application.cgpa}</dd>
                        </div>
                        <div>
                          <dt>Applied</dt>
                          <dd>
                            <CalendarDays size={13} />
                            {formatApplicationDate(application.appliedAt)}
                          </dd>
                        </div>
                      </dl>

                      <label className="admin-status-field">
                        <span>Status</span>
                        <select
                          value={application.status}
                          disabled={
                            updatingApplicationId === application.applicationId
                          }
                          onChange={(event) =>
                            updateStatus(
                              application.applicationId,
                              event.target.value
                            )
                          }
                        >
                          {APPLICATION_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </article>
                  ))}
              </section>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default Admin;
