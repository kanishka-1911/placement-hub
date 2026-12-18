import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  LoaderCircle,
  RotateCw,
  UsersRound,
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
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [applicationsError, setApplicationsError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);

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

  async function retryJobs() {
    setJobsLoading(true);
    setJobsError("");

    try {
      applyJobsResult(await requestJobs());
    } finally {
      setJobsLoading(false);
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
          </section>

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
