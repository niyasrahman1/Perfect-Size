import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const brands = ["ZARA", "H&M", "MAX", "PANTALOONS", "LEVI'S"];

const benefits = [
  { icon: "◎", title: "Personal fit", description: "Recommendations use your measurements." },
  { icon: "↗", title: "Across brands", description: "Compare sizes without starting over." },
  { icon: "▯", title: "Easy to update", description: "Your fit profile changes when you do." },
  { icon: "✓", title: "Shop with care", description: "Know when a chart is only a placeholder." },
];

export default function HomePage() {
  const { user } = useAuth();
  const profilePath = user ? "/profile" : "/register";
  const resultsPath = user ? "/results" : "/register";

  return (
    <div className="landing-page" id="home">
      <header className="landing-nav">
        <Link className="landing-brand" to="/" aria-label="SizeFit home">
          <span className="landing-brand-icon">S</span>
          <span>SizeFit<span>.</span></span>
        </Link>
        <nav className="landing-links" aria-label="Main navigation">
          <a className="active" href="#home">Home</a>
          <a href="#brands">Brands</a>
          <a href="#how-it-works">How it works</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="landing-actions">
          <Link className="landing-login" to={user ? "/dashboard" : "/login"}>
            {user ? "My profile" : "Log in"}
          </Link>
          <Link className="landing-start" to={profilePath}>Get started <span>↗</span></Link>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-copy">
            <span className="landing-kicker"><span>✦</span> FIND YOUR PERFECT FIT</span>
            <h1>Size Finder<span>.</span><br /><span className="headline-detail">Know your perfect size<br />across top brands</span></h1>
            <p>
              Enter your measurements once and get thoughtful size suggestions
              for shirts, tops, and jeans.
            </p>
            <div className="landing-hero-actions">
              <Link className="landing-primary" to={resultsPath}>Find my size <span>→</span></Link>
              <a className="landing-secondary" href="#how-it-works">See how it works</a>
            </div>
            <div className="landing-proof">
              <span className="proof-mark">✓</span>
              <span>One profile, a more considered fit.</span>
            </div>
          </div>

          <div className="fit-illustration" aria-label="Illustration showing how body measurements guide clothing size">
            <div className="illustration-orbit orbit-one" />
            <div className="illustration-orbit orbit-two" />
            <div className="illustration-halo" />
            <svg viewBox="0 0 330 520" role="img" aria-label="A person wearing a T-shirt and trousers">
              <defs>
                <linearGradient id="shirt-shade" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#30313a" />
                  <stop offset="1" stopColor="#14151c" />
                </linearGradient>
                <linearGradient id="pants-shade" x1="0" y1="0" x2="0.9" y2="1">
                  <stop offset="0" stopColor="#d7d8df" />
                  <stop offset="1" stopColor="#aeb1bd" />
                </linearGradient>
              </defs>
              <ellipse cx="166" cy="493" rx="96" ry="15" fill="#22243a" opacity=".1" />
              <path d="M116 355h105l20 127h-52l-17-87-16 87h-53z" fill="url(#pants-shade)" />
              <path d="M118 365h101l-3 17h-96z" fill="#afb2bd" />
              <path d="M111 128c14-13 30-19 53-19s40 6 55 19l43 28-26 70-22-11 7 157H107l7-157-22 11-27-70z" fill="url(#shirt-shade)" />
              <path d="M111 130 82 154l-35 91 31 12 41-74z" fill="#24252d" />
              <path d="m219 130 29 24 35 91-31 12-41-74z" fill="#202128" />
              <path d="M143 111c3 20 8 30 21 30s20-10 22-30" fill="#b8795b" />
              <path d="M130 58c0-34 16-52 37-52 25 0 41 18 41 53v25c0 31-20 53-42 53-21 0-36-23-36-53z" fill="#bb8062" />
              <path d="M128 69c-7-39 6-62 32-67 13-9 37-1 48 15 9 13 9 30 5 49l-8-22c-14-2-26-10-33-19-9 17-25 26-44 29z" fill="#19191d" />
              <path d="M145 83c5-4 10-4 15 0m21 0c5-4 10-4 15 0" fill="none" stroke="#282329" strokeWidth="3" strokeLinecap="round" />
              <path d="M158 105c7 5 15 5 22 0" fill="none" stroke="#754b41" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M104 139c16-16 36-24 60-24s46 8 62 25l-19 42h-84z" fill="#282931" opacity=".75" />
              <path d="M107 363h111" stroke="#9ba0ad" strokeWidth="2" />
              <path d="M164 151v203" stroke="#ffffff" strokeOpacity=".09" strokeWidth="2" />
              <path d="M83 213h168" stroke="#f6f5ff" strokeOpacity=".8" strokeWidth="1.5" strokeDasharray="5 5" />
            </svg>
            <div className="measure-callout callout-height"><span>HEIGHT</span><strong>{user?.height ? `${user.height} cm` : "175 cm"}</strong><small>{user?.height ? "YOUR PROFILE" : "SAMPLE"}</small></div>
            <div className="measure-callout callout-chest"><span>CHEST</span><strong>{user?.chest ? `${user.chest} cm` : "98 cm"}</strong><small>{user?.chest ? "YOUR PROFILE" : "SAMPLE"}</small></div>
            <span className="illustration-caption">FIT STARTS WITH YOU</span>
          </div>

          <aside className="measurement-widget">
            <div className="widget-heading">
              <span className="widget-ruler">⌗</span>
              <div><span className="widget-overline">YOUR PERSONAL FIT</span><h2>Start with your measurements</h2></div>
            </div>
            <div className="widget-tabs"><span className="selected">Height &amp; chest</span><span>Full profile</span></div>
            <Link className="measurement-row" to={profilePath}>
              <span className="measurement-icon">↕</span>
              <span className="measurement-info"><small>Height</small><strong>{user?.height ? `${user.height} cm` : "Add to your profile"}</strong></span>
              <span className="measurement-unit">cm⌄</span>
            </Link>
            <Link className="measurement-row" to={profilePath}>
              <span className="measurement-icon">♧</span>
              <span className="measurement-info"><small>Chest</small><strong>{user?.chest ? `${user.chest} cm` : "Add to your profile"}</strong></span>
              <span className="measurement-unit">cm⌄</span>
            </Link>
            <Link className="widget-submit" to={profilePath}>Complete your fit profile <span>→</span></Link>
            <div className="sample-recommendation">
              <div className="sample-check">✓</div>
              <div className="sample-result-copy"><span>EXAMPLE RESULT</span><p><strong>M</strong><span>Medium<br />Based on a sample chart</span></p></div>
              <span className="sample-sparkle">✦</span>
            </div>
            <p className="widget-note">Actual suggestions use your saved profile and each brand’s size chart.</p>
          </aside>
        </section>

        <section className="brand-showcase" id="brands">
          <div className="brand-showcase-copy">
            <span className="landing-section-kicker">A MORE PERSONAL SIZE GUIDE</span>
            <h2>See your size<br />across brands</h2>
            <p>Compare your fit with the charts available in your SizeFit profile.</p>
            <Link to={resultsPath}>Explore size finder <span>→</span></Link>
          </div>
          <div className="brand-wordmarks">
            {brands.map((brand, index) => (
              <div className="brand-tile" key={brand}>
                <span className={`brand-wordmark wordmark-${index}`}>{brand}</span>
                <small>SIZE GUIDE</small>
              </div>
            ))}
          </div>
        </section>

        <section className="benefit-strip" id="how-it-works">
          {benefits.map(({ icon, title, description }) => (
            <article className="benefit-item" key={title}>
              <span className="benefit-icon">{icon}</span>
              <span><strong>{title}</strong><small>{description}</small></span>
            </article>
          ))}
        </section>

        <section className="landing-how">
          <div><span className="landing-section-kicker">SIMPLE BY DESIGN</span><h2>A better fit in<br /><em>three easy steps.</em></h2></div>
          <div className="landing-how-steps">
            <article><span>01</span><h3>Save your measurements</h3><p>Add your height and key body measurements to your secure profile.</p></article>
            <article><span>02</span><h3>Choose a brand and style</h3><p>Select a chart for shirts, tops, or jeans to compare your fit.</p></article>
            <article><span>03</span><h3>Shop with more confidence</h3><p>Get a clear size suggestion and a note if you are between sizes.</p></article>
          </div>
        </section>
      </main>
      <footer className="landing-footer" id="contact">
        <Link className="landing-brand" to="/"><span className="landing-brand-icon">S</span><span>SizeFit<span>.</span></span></Link>
        <p>Better fit. Fewer returns.</p>
        <Link to={user ? "/dashboard" : "/register"}>{user ? "Go to your profile" : "Start your fit profile"} <span>↗</span></Link>
      </footer>
    </div>
  );
}
