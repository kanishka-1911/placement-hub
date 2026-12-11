
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowUpRight,
  MapPin,
  Clock3,
  SlidersHorizontal,
  BriefcaseBusiness,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const jobs = [
  {
    company: "Expleo",
    initials: "EX",
    title: "Java Backend Developer",
    location: "Chennai, Tamil Nadu",
    type: "Full-time",
    skills: ["Java", "Spring Boot", "SQL"],
    deadline: "31 Dec 2026",
    eligible: true,
  },
  {
    company: "Tech Mahindra",
    initials: "TM",
    title: "Software Test Engineer",
    location: "Bengaluru, Karnataka",
    type: "Full-time",
    skills: ["Java", "Testing", "SQL"],
    deadline: "15 Dec 2026",
    eligible: true,
  },
  {
    company: "Sample Technologies",
    initials: "ST",
    title: "Associate Developer",
    location: "Coimbatore, Tamil Nadu",
    type: "Graduate role",
    skills: ["JavaScript", "REST APIs"],
    deadline: "10 Dec 2026",
    eligible: false,
  },
];

function Dashboard() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All openings");

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const query = search.toLowerCase();

      const matchesSearch =
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        );

      const matchesFilter =
        filter === "All openings" ||
        (filter === "Eligible only" && job.eligible);

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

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
              <div className="summary-value">03</div>
              <span className="summary-note">
                Across listed companies
              </span>
            </article>

            <article className="summary-card">
              <span className="summary-label">
                Eligible opportunities
              </span>
              <div className="summary-value">02</div>
              <span className="summary-note positive">
                Based on your profile
              </span>
            </article>

            <article className="summary-card">
              <span className="summary-label">Applications sent</span>
              <div className="summary-value">01</div>
              <span className="summary-note">
                Track your progress
              </span>
            </article>
          </section>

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
              {filteredJobs.map((job) => (
                <article className="job-row" key={job.title}>
                  <div className="company-mark">{job.initials}</div>

                  <div className="job-main">
                    <div className="job-company">{job.company}</div>
                    <h3>{job.title}</h3>

                    <div className="job-meta">
                      <span>
                        <MapPin size={14} />
                        {job.location}
                      </span>
                      <span>
                        <BriefcaseBusiness size={14} />
                        {job.type}
                      </span>
                    </div>

                    <div className="skill-list">
                      {job.skills.map((skill) => (
                        <span className="skill-tag" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="job-action">
                    <span
                      className={`eligibility ${
                        job.eligible ? "is-eligible" : "not-eligible"
                      }`}
                    >
                      <span className="status-dot" />
                      {job.eligible ? "Eligible" : "Not eligible"}
                    </span>

                    <span className="deadline">
                      Closes {job.deadline}
                    </span>

                    <button className="apply-button">
                      View role <ArrowUpRight size={15} />
                    </button>
                  </div>
                </article>
              ))}

              {filteredJobs.length === 0 && (
                <div className="empty-state">
                  <Search size={22} />
                  <h3>No matching roles</h3>
                  <p>Try another company, role, or skill.</p>
                </div>
              )}
            </div>

            <p className="prototype-note">
              UI prototype · Sample data only · API integration comes next
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
