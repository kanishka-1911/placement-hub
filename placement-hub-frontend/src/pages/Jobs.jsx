
import { useEffect, useMemo, useState } from "react";
import api from "../api/client";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  CalendarDays,
  GraduationCap,
  LoaderCircle,
  RotateCw,
} from "lucide-react";

import { Link, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function Jobs() {
  const [searchParams] = useSearchParams();
  const requestedJobId = searchParams.get("jobId");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eligibilityByJob, setEligibilityByJob] = useState({});
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [applicationsByJob, setApplicationsByJob] = useState({});
  const [appliedJobIds, setAppliedJobIds] = useState(() => new Set());
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");
  const [applicationFeedback, setApplicationFeedback] = useState({});
  const [applyingJobId, setApplyingJobId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All openings");
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchJobsAndEligibility = async () => {
      let availableJobs;

      try {
        const response = await api.get("/jobs");
        if (!active) return;

        availableJobs = response.data;
        setJobs(availableJobs);
        setLoading(false);

        if (requestedJobId) {
          const requestedJob = availableJobs.find(
            (job) => String(job.id) === requestedJobId
          );
          if (requestedJob) setSelectedJob(requestedJob);
        }
      } catch {
        if (active) {
          setError("Unable to load jobs. Please try again.");
          setLoading(false);
          setEligibilityLoading(false);
        }
        return;
      }

      if (!availableJobs.length) {
        setEligibilityLoading(false);
        return;
      }

      const [eligibilityResult, applicationsResult] = await Promise.all([
        api
          .get("/student/jobs/eligible")
          .then((result) => ({ data: result.data }))
          .catch((requestError) => ({ error: requestError })),
        api
          .get("/student/applications")
          .then((result) => ({ data: result.data }))
          .catch((requestError) => ({ error: requestError })),
      ]);

      if (!active) return;

      if (Array.isArray(eligibilityResult.data)) {
        const checksByJobId = new Map(
          eligibilityResult.data.map((check) => [check.jobId, check])
        );
        setEligibilityByJob(
          Object.fromEntries(
            availableJobs.map((job) => {
              const check = checksByJobId.get(job.id);
              return [
                job.id,
                check
                  ? { data: check }
                  : { error: new Error("No eligibility result was returned.") },
              ];
            })
          )
        );
      } else {
        const eligibilityError =
          eligibilityResult.error ||
          new Error("The eligibility endpoint returned an unexpected response.");
        setEligibilityByJob(
          Object.fromEntries(
            availableJobs.map((job) => [job.id, { error: eligibilityError }])
          )
        );
      }

      if (Array.isArray(applicationsResult.data)) {
        setApplicationsByJob(
          Object.fromEntries(
            applicationsResult.data.map((application) => [
              application.jobId,
              application,
            ])
          )
        );
        setAppliedJobIds(
          new Set(applicationsResult.data.map((application) => application.jobId))
        );
        setApplicationsError("");
      } else {
        setApplicationsError(
          applicationsResult.error?.response?.data?.message ||
            applicationsResult.error?.response?.data?.error ||
            "Existing applications could not be checked."
        );
      }

      setEligibilityLoading(false);
      setApplicationsLoading(false);
    };

    fetchJobsAndEligibility();

    return () => {
      active = false;
    };
  }, [requestedJobId]);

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

      const eligibility = eligibilityByJob[job.id]?.data?.eligible;
      const matchesFilter =
        filter === "All openings" ||
        (filter === "Eligible only" && eligibility === true) ||
        (filter === "Not eligible" && eligibility === false);

      return matchesSearch && matchesFilter;
    });
  }, [jobs, search, filter, eligibilityByJob]);

  async function checkEligibility(jobId) {
    setEligibilityByJob((previous) => ({
      ...previous,
      [jobId]: { loading: true },
    }));

    try {
      const response = await api.get(`/student/jobs/${jobId}/eligibility`);
      setEligibilityByJob((previous) => ({
        ...previous,
        [jobId]: { data: response.data },
      }));
    } catch (eligibilityError) {
      setEligibilityByJob((previous) => ({
        ...previous,
        [jobId]: { error: eligibilityError },
      }));
    }
  }

  async function applyToJob(jobId) {
    if (
      appliedJobIds.has(jobId) ||
      eligibilityByJob[jobId]?.data?.eligible !== true
    ) {
      return;
    }

    setApplyingJobId(jobId);
    setApplicationFeedback((previous) => ({
      ...previous,
      [jobId]: null,
    }));

    try {
      const response = await api.post("/student/applications", { jobId });
      const application = response.data;

      setApplicationsByJob((previous) => ({
        ...previous,
        [application.jobId]: application,
      }));
      setAppliedJobIds((previous) => new Set(previous).add(application.jobId));
      setApplicationFeedback((previous) => ({
        ...previous,
        [jobId]: {
          type: "success",
          message: `Application submitted for ${application.jobTitle}.`,
        },
      }));
    } catch (applyError) {
      const responseData = applyError.response?.data;
      const message =
        responseData?.message ||
        responseData?.error ||
        (typeof responseData === "string" ? responseData : "") ||
        "Unable to submit your application. Please try again.";

      if (message.toLowerCase().includes("already applied")) {
        setAppliedJobIds((previous) => new Set(previous).add(jobId));
      }

      setApplicationFeedback((previous) => ({
        ...previous,
        [jobId]: { type: "error", message },
      }));
    } finally {
      setApplyingJobId(null);
    }
  }

  // Generate company initials for the company logo
  const getInitials = (name) => {
    if (!name) return "CO";

    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const selectedEligibility = selectedJob
    ? eligibilityByJob[selectedJob.id]
    : null;
  const selectedApplication = selectedJob
    ? applicationsByJob[selectedJob.id]
    : null;
  const selectedApplicationFeedback = selectedJob
    ? applicationFeedback[selectedJob.id]
    : null;
  const selectedJobAlreadyApplied = selectedJob
    ? appliedJobIds.has(selectedJob.id)
    : false;

  function getApplyButtonLabel() {
    if (selectedJobAlreadyApplied) {
      return selectedApplication?.status
        ? `Application: ${selectedApplication.status}`
        : "Already applied";
    }
    if (applyingJobId === selectedJob?.id) return "Submitting...";
    if (applyingJobId !== null) return "Another application is submitting...";
    if (applicationsLoading) return "Checking applications...";
    if (eligibilityLoading || selectedEligibility?.loading) {
      return "Checking eligibility...";
    }
    if (selectedEligibility?.data?.eligible === false) return "Not eligible";
    if (selectedEligibility?.error) return "Eligibility unavailable";
    return "Apply";
  }

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-panel">
        <Topbar currentPage="Find jobs" />

        <div className="page-content">
          <section className="jobs-page-heading">
            <div>
              <p className="eyebrow">CAREER OPPORTUNITIES</p>
              <h1>Explore opportunities.</h1>
              <p className="subtitle">
                Discover roles, check your eligibility and take the next step.
              </p>
            </div>

            <div className="jobs-count">
              <span>{filteredJobs.length}</span>
              <span>opportunities found</span>
            </div>
          </section>

          <section className="jobs-section">
            <div className="job-toolbar">
              <label className="search-box">
                <Search size={18} />
                <input
                  type="text"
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
                  <option>Not eligible</option>
                </select>
              </label>
            </div>

            <div className="job-list">
              {loading && (
                <div className="empty-state">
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
                  const checkingEligibility =
                    eligibilityLoading || eligibility?.loading;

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
                            eligibility?.data
                              ? eligibility.data.eligible
                                ? "is-eligible"
                                : "not-eligible"
                              : ""
                          }`}
                        >
                          {checkingEligibility ? (
                            <LoaderCircle
                              size={12}
                              className="profile-spinner"
                            />
                          ) : (
                            <span className="status-dot" />
                          )}
                          {eligibility?.data
                            ? eligibility.data.eligible
                              ? "Eligible"
                              : "Not eligible"
                            : checkingEligibility
                              ? "Checking eligibility"
                              : "Eligibility unavailable"}
                        </span>

                        <span className="deadline">
                          Closes {job.applicationDeadline}
                        </span>

                        <button
                          className="apply-button"
                          onClick={() => setSelectedJob(job)}
                        >
                          View role <ArrowUpRight size={15} />
                        </button>
                      </div>
                    </article>
                  );
                })}

              {!loading &&
                !error &&
                filteredJobs.length === 0 && (
                  <div className="empty-state">
                    {eligibilityLoading && filter !== "All openings" ? (
                      <>
                        <LoaderCircle
                          size={22}
                          className="profile-spinner"
                        />
                        <h3>Checking eligibility</h3>
                        <p>
                          The eligibility filter will update when the backend
                          checks are complete.
                        </p>
                      </>
                    ) : filter !== "All openings" &&
                      jobs.some((job) => eligibilityByJob[job.id]?.error) ? (
                      <>
                        <h3>Eligibility unavailable</h3>
                        <p>
                          Some eligibility checks could not be completed. Review
                          your saved profile and retry from a job&apos;s details.
                        </p>
                        <Link to="/profile" className="apply-button">
                          Review profile
                        </Link>
                      </>
                    ) : (
                      <>
                        <Search size={22} />
                        <h3>No matching opportunities</h3>
                        <p>Try another company, role or skill.</p>
                      </>
                    )}
                  </div>
                )}
            </div>
          </section>
        </div>
      </main>

      {selectedJob && (
        <div
          className="job-detail-overlay"
          onClick={() => setSelectedJob(null)}
        >
          <section
            className="job-detail-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="detail-top">
              <span className="eyebrow">JOB DETAILS</span>

              <button
                className="icon-button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close job details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="detail-company">
              <div className="company-mark">
                {getInitials(selectedJob.company?.name)}
              </div>

              <div>
                <div className="job-company">
                  {selectedJob.company?.name}
                </div>
                <h2>{selectedJob.title}</h2>
              </div>
            </div>

            <div className="detail-meta">
              <span>
                <MapPin size={15} />
                {selectedJob.company?.location || "Location not specified"}
              </span>

              <span>
                <BriefcaseBusiness size={15} />
                Full-time
              </span>

              <span>
                <CalendarDays size={15} />
                Closes {selectedJob.applicationDeadline}
              </span>
            </div>

            <div className="detail-section">
              <h3>About this role</h3>
              <p>{selectedJob.description}</p>
            </div>

            <div className="detail-section">
              <h3>Required skills</h3>

              <div className="skill-list">
                {selectedJob.requiredSkills?.map((skill) => (
                  <span className="skill-tag" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <h3>Eligibility criteria</h3>

              <div className="criteria-list">
                <span>
                  <GraduationCap size={16} />
                  Minimum CGPA: {selectedJob.minimumCgpa}
                </span>

                <span>
                  Maximum active backlogs: {selectedJob.maximumBacklogs}
                </span>

                <span>
                  Graduation year: {selectedJob.eligibleGraduationYear}
                </span>

                <span>
                  Departments: {selectedJob.allowedDepartments?.join(", ")}
                </span>
              </div>
            </div>

            <div className="detail-eligibility">
              {selectedEligibility?.data ? (
                <>
                  <span
                    className={`eligibility ${
                      selectedEligibility.data.eligible
                        ? "is-eligible"
                        : "not-eligible"
                    }`}
                  >
                    <span className="status-dot" />
                    {selectedEligibility.data.eligible
                      ? "Eligible"
                      : "Not eligible"}
                  </span>

                  {selectedEligibility.data.eligible ? (
                    <p>
                      The backend confirms that your saved profile meets this
                      job&apos;s eligibility criteria.
                    </p>
                  ) : selectedEligibility.data.reasons?.length ? (
                    <>
                      <p>Reasons returned by the eligibility check:</p>
                      <ul className="eligibility-reasons">
                        {selectedEligibility.data.reasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p>The backend did not provide an ineligibility reason.</p>
                  )}
                </>
              ) : selectedEligibility?.error ? (
                <>
                  <span className="eligibility not-eligible">
                    <span className="status-dot" />
                    Eligibility unavailable
                  </span>
                  <p>
                    The backend could not check this job. Make sure your profile
                    is saved, then retry the check.
                  </p>
                  <div className="eligibility-actions">
                    <Link to="/profile" className="apply-button">
                      Review profile
                    </Link>
                    <button
                      type="button"
                      className="apply-button"
                      onClick={() => checkEligibility(selectedJob.id)}
                    >
                      <RotateCw size={14} />
                      Retry check
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="eligibility">
                    <LoaderCircle size={12} className="profile-spinner" />
                    Checking eligibility
                  </span>
                  <p>
                    Your eligibility is being evaluated using your saved
                    profile and the criteria configured for this role.
                  </p>
                </>
              )}
            </div>

            {applicationsError && !selectedJobAlreadyApplied && (
              <p className="application-check-note">
                Existing applications could not be loaded. The backend will
                still reject duplicate submissions.
              </p>
            )}

            {selectedApplicationFeedback && (
              <div
                className={`${
                  selectedApplicationFeedback.type === "success"
                    ? "auth-success"
                    : "auth-error"
                } application-feedback`}
                role={
                  selectedApplicationFeedback.type === "success"
                    ? "status"
                    : "alert"
                }
              >
                {selectedApplicationFeedback.message}
              </div>
            )}

            <button
              type="button"
              className="profile-button application-submit"
              disabled={
                applicationsLoading ||
                applyingJobId !== null ||
                selectedJobAlreadyApplied ||
                selectedEligibility?.data?.eligible !== true
              }
              onClick={() => applyToJob(selectedJob.id)}
            >
              {applyingJobId === selectedJob.id && (
                <LoaderCircle size={15} className="profile-spinner" />
              )}
              {getApplyButtonLabel()}
            </button>

            <button
              className="detail-close-button"
              onClick={() => setSelectedJob(null)}
            >
              Close details
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default Jobs;
