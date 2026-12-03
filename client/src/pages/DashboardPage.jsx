import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const profileMeasurements = [
  { key: "height", label: "Height", unit: "cm" },
  { key: "weight", label: "Weight", unit: "kg" },
  { key: "chest", label: "Chest", unit: "cm" },
  { key: "waist", label: "Waist", unit: "cm" },
  { key: "hip", label: "Hip", unit: "cm" },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const completed = profileMeasurements.filter(({ key }) => user[key] != null).length;
  const progress = Math.round((completed / profileMeasurements.length) * 100);

  return (
    <div className="app-page">
      <AppHeader />
      <main className="dashboard-content">
        <section className="dashboard-hero">
          <div className="hero-copy">
            <span className="section-kicker"><span /> YOUR FIT, FIGURED OUT</span>
            <h1>Good fit is a<br /><em>feeling.</em></h1>
            <p>
              Welcome, {user.name}. Make your measurements work harder, with
              clearer size choices across every brand.
            </p>
            <div className="hero-actions">
              <Link className="button-dark" to="/results">Find my size <span>↗</span></Link>
              <Link className="text-link" to="/profile">Update my measurements</Link>
            </div>
            <div className="hero-note"><span>✳</span> A more personal way to find your fit.</div>
          </div>
          <aside className="fit-profile-card">
            <div className="profile-card-top">
              <div><span className="card-overline">YOUR FIT PROFILE</span><h2>Getting to know your fit</h2></div>
              <span className="profile-icon">✳</span>
            </div>
            <div className="progress-copy"><span>Profile progress</span><strong>{progress}%</strong></div>
            <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="profile-measurements">
              {profileMeasurements.map(({ key, label, unit }) => (
                <div className="profile-measurement" key={key}>
                  <span>{label}</span>
                  <strong>{user[key] == null ? "Add details" : `${user[key]} ${unit}`}</strong>
                </div>
              ))}
            </div>
            <div className="profile-card-bottom">
              <span>{completed} of {profileMeasurements.length} measurements added</span>
              <Link to="/profile">Complete profile <span>↗</span></Link>
            </div>
          </aside>
        </section>

        <section className="how-it-works">
          <div className="section-heading">
            <div><span className="card-overline">A SIMPLE THREE-STEP ROUTINE</span><h2>More fit. Less second-guessing.</h2></div>
            <p>Build your profile once, then use it to compare brand size charts.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span><span className="step-icon">↗</span>
              <h3>Add your measurements</h3>
              <p>Enter a few body measurements in your secure profile. You can update them whenever you need.</p>
              <Link to="/profile">Set up profile <span>→</span></Link>
            </article>
            <article className="step-card step-card-accent">
              <span className="step-number">02</span><span className="step-icon">⌕</span>
              <h3>Choose what you need</h3>
              <p>Select shirts or jeans and compare your measurements with the available brand charts.</p>
              <Link to="/results">Explore sizes <span>→</span></Link>
            </article>
            <article className="step-card">
              <span className="step-number">03</span><span className="step-icon">✓</span>
              <h3>See your fit notes</h3>
              <p>Get a clear size suggestion, including a note when your measurements fall between sizes.</p>
              <Link to="/results">View recommendations <span>→</span></Link>
            </article>
          </div>
        </section>
        <footer className="app-footer"><span>SIZEFIT</span><span>Better fit. Fewer returns.</span><button onClick={logout}>Sign out</button></footer>
      </main>
    </div>
  );
}
