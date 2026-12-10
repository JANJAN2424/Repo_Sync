"use client";

import { AppFrame } from "../components/app-frame";
import { useGitHub } from "../components/github-provider";

export default function HistoryPage() {
  const { deletionHistory } = useGitHub();
  return <AppFrame><main className="dashboard-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ACCOUNT ACTIVITY</div><h1>Deletion history<span className="heading-period">.</span></h1><p className="page-subtitle">Review repositories deleted through RepoSync in this browser.</p></div></div>
    <section className="repo-list">{deletionHistory.map((item, index) => <article className="repo-row" key={`${item.full_name}-${item.deleted_at}-${index}`}><div className="repo-row-main"><span className="repo-name">{item.full_name}</span><p>Deleted {new Date(item.deleted_at).toLocaleString()}</p></div><span className="history-status">Deleted</span></article>)}{!deletionHistory.length && <div className="repo-empty">No deletion activity yet.</div>}</section>
  </main></AppFrame>;
}
