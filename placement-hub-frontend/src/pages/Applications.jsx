import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LoaderCircle,
  RotateCw,
} from "lucide-react";
import api from "../api/client";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const APPLICATION_STATUSES = {
  APPLIED: "Applied",
  SHORTLISTED: "Shortlisted",
  SELECTED: "Selected",
  REJECTED: "Rejected",
};

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data === "string" && data) return data;

  return (
    data?.message ||
    data?.error ||
    error.message ||
    "Unable to load your applications."
  );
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

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestApplications = useCallback(async () => {
    try {
      const response = await api.get("/student/applications");
      return { data: response.data };
    } catch (requestError) {
      return { error: requestError };
    }
  }, []);

  const applyApplicationsResult = useCallback((result) => {
    if (result.error) {
      setError(getErrorMessage(result.error));
      return;
    }

    if (!Array.isArray(result.data)) {
      setError("The applications endpoint returned an unexpected response.");
      return;
    }

    setApplications(result.data);
    setError("");
  }, []);

  useEffect(() => {
    let active = true;

    requestApplications()
      .then((result) => {
        if (active) applyApplicationsResult(result);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyApplicationsResult, requestApplications]);

  async function retryLoading() {
    setLoading(true);
    setError("");

    try {
      applyApplicationsResult(await requestApplications());
    } finally {
      setLoading(false);
    }
  }

  const profileMissing = error.toLowerCase().includes("profile not found");

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <Topbar currentPage="My applications" />
        <div className="page-content">
          <section className="jobs-page-heading">
            <div>
              <p className="eyebrow">APPLICATION TRACKER</p>
              <h1>My applications</h1>
              <p className="subtitle">
                Follow the progress of the roles you have applied for.
              </p>
            </div>
            {!loading && !error && (
              <div className="jobs-count">
                <span>{applications.length}</span>
                <span>
                  {applications.length === 1 ? "application" : "applications"}
                </span>
              </div>
            )}
          </section>

          {loading && (
            <div className="empty-state" role="status">
              <LoaderCircle size={22} className="profile-spinner" />
              <p>Loading your applications...</p>
            </div>
          )}

          {!loading && error && (
            <div className="applications-error">
              <div className="auth-error" role="alert">
                {profileMissing
                  ? "Create your student profile before viewing and submitting applications."
                  : error}
              </div>
              <div className="applications-actions">
                {profileMissing ? (
                  <Link to="/profile" className="profile-button">
                    Complete profile
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="profile-button profile-button-secondary"
                    onClick={retryLoading}
                  >
                    <RotateCw size={15} />
                    Retry
                  </button>
                )}
              </div>
            </div>
          )}

          {!loading && !error && applications.length === 0 && (
            <div className="empty-state">
              <FileText size={23} />
              <h3>No applications yet</h3>
              <p>Your submitted applications will appear here.</p>
              <Link to="/jobs" className="profile-button">
                Explore jobs
              </Link>
            </div>
          )}

          {!loading && !error && applications.length > 0 && (
            <section className="application-list" aria-label="Applications">
              {applications.map((application) => {
                const status = String(application.status || "").toUpperCase();
                const statusLabel =
                  APPLICATION_STATUSES[status] || application.status;

                return (
                  <article
                    className="application-card"
                    key={application.applicationId}
                  >
                    <div className="company-mark">
                      <BriefcaseBusiness size={19} />
                    </div>
                    <div className="application-card-main">
                      <p className="job-company">{application.companyName}</p>
                      <h2>{application.jobTitle}</h2>
                      <div className="application-date">
                        <CalendarDays size={14} />
                        <time dateTime={application.appliedAt}>
                          Applied {formatApplicationDate(application.appliedAt)}
                        </time>
                      </div>
                    </div>
                    <span
                      className={`application-status application-status-${status.toLowerCase()}`}
                    >
                      {statusLabel || "Status unavailable"}
                    </span>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default Applications;
