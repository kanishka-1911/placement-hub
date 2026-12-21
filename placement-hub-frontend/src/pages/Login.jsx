import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";
import BrandLogo from "../components/BrandLogo";

function getEmailFromToken(token) {
  const payloadPart = token.split(".")[1];
  if (!payloadPart) {
    throw new Error("The login response contains an invalid token.");
  }

  const normalizedPayload = payloadPart
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(payloadPart.length / 4) * 4, "=");
  const payload = JSON.parse(atob(normalizedPayload));

  if (typeof payload.sub !== "string" || !payload.sub.includes("@")) {
    throw new Error("The login token does not contain an account email.");
  }

  return payload.sub;
}

async function getRole(token, email) {
  try {
    const response = await api.get("/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!Array.isArray(response.data)) {
      throw new Error("The account lookup returned an unexpected response.");
    }

    const account = response.data.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase()
    );
    const role = String(account?.role || "").toUpperCase();

    if (!["STUDENT", "ADMIN"].includes(role)) {
      throw new Error("Unable to determine the role for this account.");
    }

    return role;
  } catch (error) {
    if (error.response?.status === 403) return "STUDENT";
    throw error;
  }
}

async function getDisplayName(role, token, email) {
  if (role === "ADMIN") return "Administrator";

  try {
    const response = await api.get("/student/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const profileName = response.data?.fullName?.trim();
    return profileName || email.split("@")[0];
  } catch (error) {
    if (error.response?.status === 500) {
      return email.split("@")[0];
    }
    throw error;
  }
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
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
      const token = response.data?.token;

      if (typeof token !== "string" || !token) {
        throw new Error(
          "The login response does not contain an authentication token."
        );
      }

      const email = getEmailFromToken(token);
      const role = await getRole(token, email);
      const name = await getDisplayName(role, token, email);

      login({
        token,
        email,
        role,
        name,
      });

      navigate(
        location.state?.from?.pathname ||
          (role === "ADMIN" ? "/admin" : "/dashboard"),
        { replace: true }
      );
    } catch (err) {
      const responseMessage =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || err.response?.data?.error;
      const message =
        responseMessage || err.message || "Unable to log in. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link to="/login" className="auth-brand">
          <BrandLogo className="auth-brand-mark" />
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
            <BrandLogo className="auth-brand-mark" />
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