import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitForm(event) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <header className="auth-topbar">
          <Link className="brand-lockup" to="/login" aria-label="SizeFit">
            <span className="brand-symbol">S</span>
            <span>sizefit<span className="brand-period">.</span></span>
          </Link>
          <p>
            {isRegister ? "Already have an account?" : "New to SizeFit?"}{" "}
            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Log in" : "Create account"}
            </Link>
          </p>
        </header>

        <div className="auth-layout">
          <section className="auth-story">
            <span className="story-kicker"><span /> YOUR PERSONAL FIT GUIDE</span>
            <h2>Wear what fits.<br /><em>Feel like you.</em></h2>
            <p className="story-copy">
              One simple profile. Better size choices across the brands you love.
              Less guesswork, more getting on with your day.
            </p>
            <div className="fit-preview">
              <div className="preview-heading">
                <span>YOUR FIT PROFILE</span>
                <span className="preview-status"><span /> READY WHEN YOU ARE</span>
              </div>
              <div className="preview-measurements">
                <div><span>CHEST</span><strong>Made for you</strong><span>01</span></div>
                <div><span>WAIST</span><strong>Across brands</strong><span>02</span></div>
                <div><span>HIP</span><strong>More confident fit</strong><span>03</span></div>
              </div>
              <div className="preview-footer"><span>SIZE, WITH A LITTLE MORE CERTAINTY.</span><span>↗</span></div>
            </div>
            <div className="story-trust">
              <span className="trust-mark">✓</span>
              <span>Your measurements stay yours. Update them any time.</span>
            </div>
          </section>

          <section className="auth-card">
            <div className="form-step"><span>01</span><span>YOUR ACCOUNT</span></div>
            <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
            <p className="form-intro">
              {isRegister
                ? "Start with the basics. Your personal fit profile comes next."
                : "Sign in to pick up right where you left off."}
            </p>
            <form onSubmit={submitForm}>
              {isRegister && (
                <label>
                  Full name
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="How should we address you?"
                    required
                    maxLength={80}
                    autoComplete="name"
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={updateField}
                  placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                  required
                  minLength={8}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                />
                {isRegister && <small>Use 8 or more characters.</small>}
              </label>
              {message && (
                <p className="error-box" role="alert">
                  <span aria-hidden="true">!</span>{message}
                </p>
              )}
              <button className="primary auth-submit" disabled={busy}>
                <span>{busy ? "Please wait…" : isRegister ? "Create my account" : "Log in"}</span>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
            <p className="form-privacy">By continuing, you agree to use your measurements for sizing recommendations.</p>
            <p className="auth-mobile-switch">
              {isRegister ? "Already have an account?" : "New to SizeFit?"}{" "}
              <Link to={isRegister ? "/login" : "/register"}>
                {isRegister ? "Log in" : "Create account"}
              </Link>
            </p>
          </section>
        </div>
        <footer className="auth-footer"><span>SIZEFIT © 2026</span><span>BETTER FIT. FEWER RETURNS.</span></footer>
      </div>
    </main>
  );
}
