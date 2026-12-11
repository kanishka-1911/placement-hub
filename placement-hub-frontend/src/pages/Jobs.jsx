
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
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All openings");
  const [selectedJob, setSelectedJob] = useState(null);

  // Fetch jobs from Spring Boot backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get("/jobs");
        setJobs(response.data);
      } catch (err) {
        console.error("Failed to fetch jobs:", err);
        setError("Unable to load jobs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // Search jobs by title, company, location or skills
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

      // Eligibility filters will be connected to the backend next.
      const matchesFilter = filter === "All openings";

      return matchesSearch && matchesFilter;
    });
  }, [jobs, search, filter]);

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
                filteredJobs.map((job) => (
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
                      <span className="eligibility">
                        <span className="status-dot" />
                        Check eligibility next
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
                ))}

              {!loading &&
                !error &&
                filteredJobs.length === 0 && (
                  <div className="empty-state">
                    <Search size={22} />
                    <h3>No matching opportunities</h3>
                    <p>Try another company, role or skill.</p>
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
              <span className="eligibility">
                <span className="status-dot" />
                Eligibility check coming next
              </span>

              <p>
                Your eligibility will be evaluated using your student profile
                and the placement criteria configured for this role.
              </p>
            </div>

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
