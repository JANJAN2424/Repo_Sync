"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { AppFrame } from "../components/app-frame";
import { useGitHub } from "../components/github-provider";

export default function SettingsPage() {
  const { user, loading, error, connect, disconnect } = useGitHub();
  const [token, setToken] = useState("");
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    try {
      await connect(token);
      setToken("");
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not connect to GitHub.");
    }
  }

  return <AppFrame><main className="dashboard-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PREFERENCES & CONNECTION</div><h1>Settings<span className="heading-period">.</span></h1><p className="page-subtitle">Manage your local GitHub connection and app preferences.</p></div></div>
    <section className="route-card">
      <h2>GitHub connection</h2>
      {user ? <>
        <p className="connection-success">Connected as <strong>@{user.login}</strong>. {user.name ? `${user.name} · ` : ""}Loaded account repositories.</p>
        <p className="settings-note">To delete repositories or change visibility, your fine-grained token needs Administration: write. Classic tokens need delete_repo for deletion; your account also needs admin access. Organization policies may restrict these actions.</p>
        <button className="secondary-button" type="button" onClick={disconnect}>Disconnect / replace token</button>
      </> : <>
        <p>Connect with a personal access token. It is stored only in this browser and sent directly to GitHub from your device.</p>
        <form className="token-form" onSubmit={handleSubmit}>
          <label className="settings-label" htmlFor="github-token">Personal access token</label>
          <input id="github-token" className="settings-input" type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Paste your GitHub token" autoComplete="new-password" required />
          <button className="secondary-button" type="submit" disabled={loading || !token.trim()}>{loading ? "Connecting…" : "Connect GitHub"}</button>
        </form>
        {(formError || error) && <p className="connection-error" role="alert">{formError || error}</p>}
        <p className="settings-note">To view private repositories, the token must be granted access to them. For a fine-grained token, select the correct resource owner, include the private repositories (or choose all repositories), and grant Metadata: read. A classic token needs the repo scope. Deleting requires Administration: write on fine-grained tokens or delete_repo on classic tokens. Changing visibility also requires Administration: write for fine-grained tokens, and your account needs repository admin access.</p>
      </>}
    </section>
  </main></AppFrame>;
}
