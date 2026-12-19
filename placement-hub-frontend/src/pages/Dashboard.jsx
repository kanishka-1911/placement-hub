import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowUpRight,
  MapPin,
  Clock3,
  SlidersHorizontal,
  BriefcaseBusiness,
  LoaderCircle,
} from "lucide-react";
import api from "../api/client";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function getInitials(name) {
  if (!name) return "CO";

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getErrorMessage(error, fallback) {
  const data = error.response?.data;
  if (typeof data === "string" && data) return data;

  return data?.message || data?.error || error.message || fallback;
}

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [eligibilityByJob, setEligibilityByJob] = useState({});
  const [applicationsCount, setApplicationsCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eligibilityError, setEligibilityError] = useState("");
  const [applicationsError, setApplicationsError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All openings");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const jobsResponse = await api.get("/jobs");
        if (!Array.isArray(jobsResponse.data)) {
          throw new Error("The jobs endpoint returned an unexpected response.");
        }

        if (!active) return;
        setJobs(jobsResponse.data);

        const [eligibilityResult, applicationsResult] =
          await Promise.allSettled([
            api.get("/student/jobs/eligible"),
            api.get("/student/applications"),
          ]);

        if (!active) return;

        if (
          eligibilityResult.status === "fulfilled" &&
          Array.isArray(eligibilityResult.value.data)
        ) {
          setEligibilityByJob(
            Object.fromEntries(
              eligibilityResult.value.data.map((check) => [
                check.jobId,
                check,
              ])
            )
          );
          setEligibilityError("");
        } else {
          const eligibilityFailure =
            eligibilityResult.status === "rejected"
              ? eligibilityResult.reason
              : new Error("The eligibility endpoint returned an unexpected response.");
          setEligibilityError(
            getErrorMessage(
              eligibilityFailure,
              "Your eligibility could not be loaded."
            )
          );
        }

        if (
          applicationsResult.status === "fulfilled" &&
          Array.isArray(applicationsResult.value.data)
        ) {
          setApplicationsCount(applicationsResult.value.data.length);
          setApplicationsError("");
        } else {
          const applicationsFailure =
            applicationsResult.status === "rejected"
              ? applicationsResult.reason
              : new Error("The applications endpoint returned an unexpected response.");
          setApplicationsError(
            getErrorMessage(
              applicationsFailure,
              "Your applications could not be loaded."
            )
          );
        }
      } catch (loadError) {
        if (active) {
          setError(getErrorMessage(loadError, "Unable to load jobs."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return jobs.filter((job) => {
      const companyName = job.company?.name || "";
      const location = job.company?.location || "";
      const matchesSearch =
        job.title?.toLowerCase().includes(query) ||
        companyName.toLowerCase().includes(query) ||
        location.toLowerCase().includes(query) ||
        job.requiredSkills?.some((skill) =>
          skill.toLowerCase().includes(query)
        );

      const eligible = eligibilityByJob[job.id]?.eligible;
      const matchesFilter =
        filter === "All openings" ||
        (filter === "Eligible only" && eligible === true);

      return matchesSearch && matchesFilter;
    });
  }, [eligibilityByJob, filter, jobs, search]);

  const eligibleCount = jobs.filter(
    (job) => eligibilityByJob[job.id]?.eligible === true
  ).length;

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-panel">
        <Topbar currentPage="Overview" />

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">STUDENT WORKSPACE</p>
              <h1>Your next step starts here.</h1>
              <p className="subtitle">
                Find opportunities that fit your skills and eligibility.
              </p>
            </div>

            <div className="date-note">
              <Clock3 size={15} />
              <span>Stay ahead of deadlines</span>
            </div>
          </section>

          <section className="summary-grid">
            <article className="summary-card">
              <span className="summary-label">Open positions</span>
              <div className="summary-value">
                {loading ? "—" : jobs.length}
              </div>
              <span className="summary-note">Across listed companies</span>
            </article>

            <article className="summary-card">
              <span className="summary-label">Eligible opportunities</span>
              <div className="summary-value">
                {loading || eligibilityError ? "—" : eligibleCount}
              </div>
              <span className="summary-note positive">
                Based on your saved profile
              </span>
            </article>

            <article className="summary-card">
              <span className="summary-label">Applications sent</span>
              <div className="summary-value">
                {loading || applicationsError ? "—" : applicationsCount ?? 0}
              </div>
              <span className="summary-note">Track your progress</span>
            </article>
          </section>

          {eligibilityError && !loading && (
            <div className="auth-error dashboard-notice" role="alert">
              Eligibility unavailable: {eligibilityError}
            </div>
          )}
          {applicationsError && !loading && (
            <div className="auth-error dashboard-notice" role="alert">
              Applications unavailable: {applicationsError}
            </div>
          )}

          <section className="jobs-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">OPPORTUNITIES</p>
                <h2>Find your fit</h2>
                <p className="section-description">
                  Roles worth a closer look.
                </p>
              </div>

              <Link to="/jobs" className="text-button">
                View all jobs <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="job-toolbar">
              <label className="search-box">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search roles, companies or skills"
                />
              </label>

              <label className="filter-box">
                <SlidersHorizontal size={16} />
                <select
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option>All openings</option>
                  <option>Eligible only</option>
                </select>
              </label>
            </div>

            <div className="job-list">
              {loading && (
                <div className="empty-state" role="status">
                  <LoaderCircle size={22} className="profile-spinner" />
                  <p>Loading opportunities...</p>
                </div>
              )}

              {!loading && error && (
                <div className="empty-state">
                  <p>{error}</p>
                </div>
              )}

              {!loading &&
                !error &&
                filteredJobs.map((job) => {
                  const eligibility = eligibilityByJob[job.id];

                  return (
                    <article className="job-row" key={job.id}>
                      <div className="company-mark">
                        {getInitials(job.company?.name)}
                      </div>

                      <div className="job-main">
                        <div className="job-company">
                          {job.company?.name || "Company"}
                        </div>
                        <h3>{job.title}</h3>

                        <div className="job-meta">
                          <span>
                            <MapPin size={14} />
                            {job.company?.location || "Location not specified"}
                          </span>
                          <span>
                            <BriefcaseBusiness size={14} />
                            Full-time
                          </span>
                        </div>

                        <div className="skill-list">
                          {job.requiredSkills?.map((skill) => (
                            <span className="skill-tag" key={skill}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="job-action">
                        <span
                          className={`eligibility ${
                            eligibility
                              ? eligibility.eligible
                                ? "is-eligible"
                                : "not-eligible"
                              : ""
                          }`}
                        >
                          <span className="status-dot" />
                          {eligibility
                            ? eligibility.eligible
                              ? "Eligible"
                              : "Not eligible"
                            : "Eligibility unavailable"}
                        </span>

                        <span className="deadline">
                          Closes {job.applicationDeadline}
                        </span>

                        <Link
                          to={`/jobs?jobId=${job.id}`}
                          className="apply-button"
                        >
                          View role <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </article>
                  );
                })}

              {!loading && !error && filteredJobs.length === 0 && (
                <div className="empty-state">
                  <Search size={22} />
                  <h3>No matching roles</h3>
                  <p>Try another company, role, or skill.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
