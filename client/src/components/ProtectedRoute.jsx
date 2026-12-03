import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import React from "react";

export default function ProtectedRoute() {
  const { user, loading, sessionError, restoreSession } = useAuth();

  if (loading) {
    return <main className="page"><p role="status">Checking your session…</p></main>;
  }
  if (sessionError) {
    return (
      <main className="page">
        <section className="card">
          <p className="error" role="alert">Could not verify your session: {sessionError}</p>
          <button className="primary" onClick={restoreSession}>Try again</button>
        </section>
      </main>
    );
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
