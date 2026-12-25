"use client";

import { useState } from "react";

/** Posts to Better Auth's own endpoint, so its rate limit applies. */
export function LoginForm() {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  return (
    <form method="post" className="form" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      const data = new FormData(e.currentTarget);
      try {
        const res = await fetch("/api/auth/sign-in/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) });
        if (res.ok) { window.location.assign("/admin"); return; }
        setError(res.status === 429 ? "Too many attempts. Wait five minutes, then try again." : "That email and password do not match.");
      } catch { setError("The server could not be reached. Try again."); }
      setBusy(false);
    }}>
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="primary" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      <p role="alert" className="error">{error}</p>
    </form>
  );
}
