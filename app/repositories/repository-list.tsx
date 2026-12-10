"use client";

import { useState } from "react";
import { AppFrame } from "../components/app-frame";
import { useGitHub } from "../components/github-provider";

export type RepositoryFilter = "all" | "public" | "private" | "archived";
const headings: Record<RepositoryFilter, string> = {
  all: "Repositories",
  public: "Public repositories",
  private: "Private repositories",
  archived: "Archived repositories",
};

export default function RepositoryList({ filter }: { filter: RepositoryFilter }) {
  const { user, repos, loading, deleteRepository, updateRepositoryVisibility } = useGitHub();
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState("");
  const [updatingVisibility, setUpdatingVisibility] = useState("");
  const visibleRepos = filter === "archived" ? repos.filter((repo) => repo.archived) : filter === "public" ? repos.filter((repo) => !repo.private) : filter === "private" ? repos.filter((repo) => repo.private) : repos;

  async function handleDelete(fullName: string) {
    if (!window.confirm(`Permanently delete ${fullName} from GitHub? This cannot be undone.`)) return;
    setActionError("");
    setDeleting(fullName);
    try {
      await deleteRepository(fullName);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Delete failed.");
    } finally {
      setDeleting("");
    }
  }

  async function handleVisibilityChange(fullName: string, isPrivate: boolean) {
    const action = isPrivate ? "make private" : "make public";
    const impact = isPrivate ? "Only people with access will be able to view it." : "Anyone on the internet will be able to view it.";
    if (!window.confirm(`Are you sure you want to ${action} ${fullName}? ${impact}`)) return;
    setActionError("");
    setUpdatingVisibility(fullName);
    try {
      await updateRepositoryVisibility(fullName, isPrivate);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not change repository visibility.");
    } finally {
      setUpdatingVisibility("");
    }
  }

  return <AppFrame><main className="dashboard-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> REPOSITORY LIBRARY</div><h1>{headings[filter]}<span className="heading-period">.</span></h1><p className="page-subtitle">Find and organize repositories by visibility and status.</p></div></div>
    {loading ? <section className="route-card"><h2>Connecting to GitHub...</h2><p>Loading your repositories.</p></section> : !user ? <section className="route-card"><h2>Connect GitHub to view repositories</h2><p>Your public and private repositories will appear here. A token must be allowed to access each private repository.</p><a className="secondary-button" href="/settings">Open settings</a></section> : <>
      <section className="repo-toolbar"><span>{visibleRepos.length} repositories for <strong>@{user.login}</strong></span><a className="text-link" href="/settings">Connection settings</a></section>
      <section className="repo-list">{visibleRepos.map((repo) => <article className="repo-row" key={repo.id}>
        <div className="repo-row-main"><a href={repo.html_url} target="_blank" rel="noreferrer" className="repo-name">{repo.full_name}</a>{repo.description && <p>{repo.description}</p>}<div className="repo-meta"><span>{repo.private ? "Private" : "Public"}</span>{repo.archived && <span>Archived</span>}{repo.language && <span>{repo.language}</span>}<span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span></div></div>
        <div className="repo-row-actions"><span className="repo-stars">Stars: {repo.stargazers_count}</span><button className="visibility-button" type="button" disabled={Boolean(updatingVisibility) || Boolean(deleting)} onClick={() => void handleVisibilityChange(repo.full_name, !repo.private)}>{updatingVisibility === repo.full_name ? "Updating..." : repo.private ? "Make public" : "Make private"}</button><button className="delete-button" type="button" disabled={Boolean(deleting) || Boolean(updatingVisibility)} onClick={() => void handleDelete(repo.full_name)}>{deleting === repo.full_name ? "Deleting..." : "Delete"}</button></div>
      </article>)}{visibleRepos.length === 0 && <div className="repo-empty">No repositories match this view.</div>}</section>
      {filter === "private" && visibleRepos.length === 0 && <p className="settings-note">If you expected private repositories, reconnect with a token that can access them. Fine-grained tokens need Metadata: read and must include the repositories; classic tokens need the repo scope.</p>}
      {actionError && <p className="connection-error" role="alert">{actionError}</p>}
    </>}
  </main></AppFrame>;
}
