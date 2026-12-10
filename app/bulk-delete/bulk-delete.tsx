"use client";

import { useState } from "react";
import { AppFrame } from "../components/app-frame";
import { useGitHub } from "../components/github-provider";

export default function BulkDeletePage() {
  const { user, repos, loading, deleteRepository } = useGitHub();
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function toggle(fullName: string) {
    setSelected((current) => current.includes(fullName) ? current.filter((name) => name !== fullName) : [...current, fullName]);
  }

  async function deleteSelected() {
    const names = repos.filter((repo) => selected.includes(repo.full_name)).map((repo) => repo.full_name);
    if (!names.length || !window.confirm(`Permanently delete ${names.length} selected ${names.length === 1 ? "repository" : "repositories"}? This cannot be undone.\n\n${names.join("\n")}`)) return;
    setDeleting(true); setError(""); setMessage("");
    let deleted = 0;
    for (const name of names) {
      try {
        await deleteRepository(name);
        deleted += 1;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : `Could not delete ${name}.`);
        break;
      }
    }
    setSelected([]);
    if (deleted) setMessage(`Deleted ${deleted} ${deleted === 1 ? "repository" : "repositories"}.`);
    setDeleting(false);
  }

  const allSelected = repos.length > 0 && repos.every((repo) => selected.includes(repo.full_name));
  return <AppFrame><main className="dashboard-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> REPOSITORY MANAGEMENT</div><h1>Bulk delete<span className="heading-period">.</span></h1><p className="page-subtitle">Select repositories to permanently remove from GitHub.</p></div></div>
    {loading ? <section className="route-card"><h2>Loading repositories...</h2></section> : !user ? <section className="route-card"><h2>Connect GitHub to continue</h2><p>Your token must have access to the repositories you want to delete.</p><a className="secondary-button" href="/settings">Open settings</a></section> : <>
      <div className="bulk-toolbar"><label><input type="checkbox" checked={allSelected} onChange={(event) => setSelected(event.target.checked ? repos.map((repo) => repo.full_name) : [])} /> Select all ({repos.length})</label><button className="delete-button" type="button" disabled={!selected.length || deleting} onClick={() => void deleteSelected()}>{deleting ? "Deleting..." : `Delete selected (${selected.length})`}</button></div>
      <section className="repo-list">{repos.map((repo) => <label className="repo-row bulk-repo-row" key={repo.id}>
        <input type="checkbox" checked={selected.includes(repo.full_name)} disabled={deleting} onChange={() => toggle(repo.full_name)} />
        <span className="repo-row-main"><span className="repo-name">{repo.full_name}</span><span className="repo-meta"><span>{repo.private ? "Private" : "Public"}</span>{repo.archived && <span>Archived</span>}</span></span>
      </label>)}{!repos.length && <div className="repo-empty">No repositories available.</div>}</section>
      {message && <p className="connection-success" role="status">{message}</p>}
      {error && <p className="connection-error" role="alert">{error}</p>}
      <p className="settings-note">GitHub allows deletion only when your account has repository admin access and the token has Administration: write permission. Classic tokens require delete_repo scope.</p>
    </>}
  </main></AppFrame>;
}
