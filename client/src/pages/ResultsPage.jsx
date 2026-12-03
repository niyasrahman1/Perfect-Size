import { useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const fitLabels = {
  exact: "Good range match",
  between: "Between sizes",
  split: "Measurements span sizes",
  closest: "Closest available",
  outside: "Outside chart range",
};

function RecommendationCard({ result, index, category }) {
  const categoryLabel = category === "top" ? "TOPS" : category === "jeans" ? "JEANS" : "SHIRTS";

  return (
    <article className="size-result-card">
      <div className="result-card-top">
        <span className="result-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="brand-category">{categoryLabel}</span>
      </div>
      <h2>{result.brand.name}</h2>
      {result.status === "chart_unavailable" ? (
        <div className="chart-unavailable-block"><span>COMING SOON</span><p>{result.message}</p></div>
      ) : (
        <>
          <div className="recommendation-size-row"><span>YOUR SUGGESTED SIZE</span><strong>{result.recommendedSize}</strong></div>
          <span className={`fit-badge fit-${result.fit}`}><i />{fitLabels[result.fit]}</span>
          <p className="fit-note">{result.fitNote}</p>
          {result.chartRanges?.length > 0 && (
            <div className="result-chart-ranges">
              <span>CHART RANGE FOR {result.recommendedSize}</span>
              {result.chartRanges.map(({ measurement, min, max }) => (
                <p key={measurement}>
                  <span>{measurement}</span>
                  <strong>{min}–{max} cm</strong>
                </p>
              ))}
            </div>
          )}
          {result.isPlaceholder && (
            <p className="placeholder-note">
              Sample size data — verify with the brand’s official chart before ordering.
            </p>
          )}
        </>
      )}
    </article>
  );
}

function RecommendationGrid({ results, category }) {
  return (
    <section className="result-grid" aria-label="Size recommendations" aria-live="polite">
      {results.map((result, index) => (
        <RecommendationCard
          key={result.brand.slug}
          result={result}
          index={index}
          category={category}
        />
      ))}
    </section>
  );
}

export default function ResultsPage() {
  const { getRecommendations } = useAuth();
  const [category, setCategory] = useState("shirt");
  const [results, setResults] = useState(null);
  const [chartCategory, setChartCategory] = useState("shirt");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadResults(event) {
    event.preventDefault();
    setError("");
    setResults(null);
    setBusy(true);
    try {
      const data = await getRecommendations(category);
      setResults(data.results);
      setChartCategory(data.category);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const exactMatches = results?.filter(
    (result) => result.status === "matched" && result.fit === "exact",
  ) ?? [];
  const otherResults = results?.filter(
    (result) => result.status !== "matched" || result.fit !== "exact",
  ) ?? [];

  return (
    <div className="app-page">
      <AppHeader />
      <main className="inner-page results-page">
        <header className="results-hero">
          <div>
            <span className="section-kicker"><span /> THE SIZE GUIDE, MADE PERSONAL</span>
            <h1>Find your kind<br />of <em>fit.</em></h1>
            <p>Compare your measurements against each available brand chart. One profile, more confident choices.</p>
          </div>
          <div className="results-hero-note"><span className="note-icon">↗</span><span><strong>Thoughtful fit notes</strong>See when a size fits, when to size up, and when a chart needs a closer look.</span></div>
        </header>
        <form className="recommendation-form" onSubmit={loadResults}>
          <div className="form-select-wrap">
            <span className="card-overline">01 / WHAT ARE YOU SHOPPING FOR?</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="shirt">Shirts &amp; tops</option>
              <option value="jeans">Jeans</option>
            </select>
          </div>
          <div className="recommendation-action">
            <span className="selection-note">Matched to your saved profile</span>
            <button className="button-dark" disabled={busy}>
            {busy ? "Comparing charts…" : "Compare sizes"} <span>↗</span>
            </button>
          </div>
        </form>
        {error && (
          <div className="results-error">
            <div><span className="error-icon">!</span><p className="error" role="alert">{error}</p></div>
            <Link to="/profile">Update my measurements <span>→</span></Link>
          </div>
        )}
        {results === null && !error && (
          <section className="results-empty-state">
            <div className="empty-art"><span>FIT</span><i /><b /></div>
            <div><span className="card-overline">YOUR NEXT STEP</span><h2>Your fit, across brands.</h2><p>Choose shirts, tops, or jeans above to see a size suggestion for each brand with a chart available.</p></div>
          </section>
        )}
        {results && results.length === 0 && (
          <div className="results-empty-state"><span className="empty-state-icon">✳</span><div><h2>No brands just yet.</h2><p>There are no active brand charts to compare at the moment.</p></div></div>
        )}
        {results && results.length > 0 && (
          <>
            <div className="results-count">
              <span>EXACT SIZE-CHART MATCHES</span>
              <strong>{exactMatches.length} {exactMatches.length === 1 ? "brand" : "brands"}</strong>
            </div>
            {exactMatches.length > 0 ? (
              <RecommendationGrid results={exactMatches} category={chartCategory} />
            ) : (
              <div className="results-empty-state">
                <span className="empty-state-icon">✳</span>
                <div><h2>No exact chart matches yet.</h2><p>No available brand range contains all of your selected measurements. Review the other size suggestions below.</p></div>
              </div>
            )}
            {otherResults.length > 0 && (
              <>
                <div className="results-count other-results-count">
                  <span>OTHER SIZE SUGGESTIONS</span>
                  <strong>{otherResults.length} {otherResults.length === 1 ? "brand" : "brands"}</strong>
                </div>
                <RecommendationGrid results={otherResults} category={chartCategory} />
              </>
            )}
            <p className="results-disclaimer">
              These results compare brand size charts; individual clothing products and product photos are not available in the catalog yet.
            </p>
          </>
        )}
        <p className="results-back-link"><Link to="/dashboard">← Back to overview</Link></p>
      </main>
    </div>
  );
}
