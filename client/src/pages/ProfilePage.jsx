import { useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const fields = [
  { name: "height", label: "Height", unit: "cm", min: 80, max: 260 },
  { name: "weight", label: "Weight", unit: "kg", min: 20, max: 400 },
  { name: "chest", label: "Chest", unit: "cm", min: 30, max: 250 },
  { name: "waist", label: "Waist", unit: "cm", min: 30, max: 250 },
  { name: "hip", label: "Hip", unit: "cm", min: 30, max: 250 },
];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    gender: user.gender || "",
    ...Object.fromEntries(fields.map(({ name }) => [name, user[name] ?? ""])),
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitForm(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    const profile = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        key === "gender" ? value || null : value === "" ? null : Number(value),
      ]),
    );
    try {
      await updateProfile(profile);
      setMessage("Measurements saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-page">
      <AppHeader />
      <main className="inner-page">
        <header className="page-heading">
          <div><span className="section-kicker"><span /> YOUR PERSONAL FIT PROFILE</span><h1>Your measurements<span>.</span></h1></div>
          <p>A few details help us compare the right parts of your fit with each size chart.</p>
        </header>
        <div className="profile-layout">
          <section className="surface-card profile-form-card">
            <div className="surface-heading">
              <div><span className="card-overline">YOUR DETAILS</span><h2>Body measurements</h2></div>
              <span className="private-mark">PRIVATE BY DEFAULT</span>
            </div>
            <form onSubmit={submitForm}>
              <label>
                Sizing category
                <select name="gender" value={form.gender} onChange={updateField}>
                  <option value="">Choose an option</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
                <small>Used to choose the matching brand size chart.</small>
              </label>
              <div className="measurements-grid">
                {fields.map(({ name, label, unit, min, max }) => (
                  <label key={name}>
                    {label} <span className="unit">({unit})</span>
                    <input
                      type="number"
                      name={name}
                      value={form[name]}
                      onChange={updateField}
                      min={min}
                      max={max}
                      step="0.1"
                      inputMode="decimal"
                      placeholder="Add measurement"
                    />
                  </label>
                ))}
              </div>
              <p className="field-note">Enter body measurements, not garment measurements. All measurements are optional.</p>
              {error && <p className="error-box" role="alert">{error}</p>}
              {message && <p className="success-box" role="status"><span>✓</span>{message}</p>}
              <button className="button-dark save-button" disabled={busy}>
                {busy ? "Saving…" : "Save measurements"} <span>↗</span>
              </button>
            </form>
            <p className="profile-back-link"><Link to="/dashboard">← Back to overview</Link></p>
          </section>
          <aside className="surface-card measure-guide">
            <span className="guide-spark">✳</span>
            <span className="card-overline">A BETTER MEASUREMENT</span>
            <h2>Take a moment<br />to measure well.</h2>
            <p className="guide-intro">Use a soft tape measure and keep it comfortably close—not tight.</p>
            <ol>
              <li><span>01</span><p><strong>Chest</strong>Measure around the fullest part, keeping the tape level.</p></li>
              <li><span>02</span><p><strong>Waist</strong>Measure around your natural waist without holding your breath.</p></li>
              <li><span>03</span><p><strong>Hip</strong>Measure around the fullest part of your hips.</p></li>
            </ol>
            <div className="guide-footnote">Tip: measurements can be updated any time as your fit needs change.</div>
          </aside>
        </div>
      </main>
    </div>
  );
}
