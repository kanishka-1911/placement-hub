import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);
      const data = response.data;

      if (!data.token || !data.email || !data.role) {
        throw new Error(
          "The login response does not contain the expected token, email and role."
        );
      }

      const role = String(data.role).toUpperCase();

      if (!["STUDENT", "ADMIN"].includes(role)) {
        throw new Error("Your account has an unrecognized role.");
      }

      login({
        token: data.token,
        email: data.email,
        role,
      });

      navigate(
        role === "ADMIN" ? "/admin" : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to log in. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link to="/login" className="auth-brand">
          <span className="auth-brand-mark">p.</span>
          placement<span>hub</span>
        </Link>

        <div className="auth-brand-content">
          <p className="auth-eyebrow">YOUR CAREER, IN MOTION</p>
          <h1>Make your next move count.</h1>
          <p>
            Discover opportunities, understand your eligibility,
            and keep every application in one place.
          </p>

          <div className="auth-feature">
            <BriefcaseBusiness size={19} />
            <span>Opportunities matched to your profile</span>
          </div>
        </div>

        <p className="auth-footer-note">
          Placement Hub · Student and administrator portal
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark">p.</span>
            placementhub
          </div>

          <p className="auth-eyebrow">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <p className="auth-description">
            Enter your registered credentials to continue.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="auth-switch">
            New to Placement Hub? <Link to="/register">Create an account</Link>
          </p>

          <p className="auth-security-note">
            Your account access is protected by the backend's
            authentication and authorization rules.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;