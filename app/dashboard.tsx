"use client";

import { useGitHub } from "./components/github-provider";
import Image from "next/image";
import catLogo from "../assets/cat.png";

const icons = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
  repo: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9m-7 3v5m-2-2 2 2 2-2" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" transform="translate(-1 -1)" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.6 1.3 15 3a13 13 0 0 0-7 0C5.4 1.3 3.2 1.6 3.2 1.6a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 7 18v4" transform="translate(2 0)" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
};

function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

const navigation = [
  { label: "Dashboard", icon: "grid", href: "/", active: true },
  { label: "All repositories", icon: "repo", href: "/repositories" },
  { label: "Public", icon: "globe", href: "/repositories/public", count: "—" },
  { label: "Private", icon: "lock", href: "/repositories/private", count: "—" },
  { label: "Archived", icon: "archive", href: "/repositories/archived", count: "—" },
];

function NavLink({ label, icon, href, active, count }: { label: string; icon: keyof typeof icons; href: string; active?: boolean; count?: string | number }) {
  return <a href={href} className={`nav-link${active ? " nav-link-active" : ""}`} aria-current={active ? "page" : undefined}><Icon name={icon} size={17} /><span>{label}</span>{count !== undefined && <span className="nav-count">{count}</span>}</a>;
}

const metrics = [
  { label: "Total repositories", value: "—", icon: "repo", note: "Connect GitHub to load" },
  { label: "Public", value: "—", icon: "globe", note: "Live account data" },
  { label: "Private", value: "—", icon: "lock", note: "Live account data" },
  { label: "Archived", value: "—", icon: "archive", note: "Live account data" },
] as const;

export default function Home() {
  const { user, repos, loading, deletionHistory } = useGitHub();
  const repositoryMetrics = [
    repos.length,
    repos.filter((repo) => !repo.private).length,
    repos.filter((repo) => repo.private).length,
    repos.filter((repo) => repo.archived).length,
  ];
  const languageCounts = repos.reduce<Record<string, number>>((counts, repo) => {
    if (repo.language) counts[repo.language] = (counts[repo.language] ?? 0) + 1;
    return counts;
  }, {});
  const languageStats = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const repositoriesWithLanguage = Object.values(languageCounts).reduce((sum, count) => sum + count, 0);
  const totalStorageMb = repos.reduce((sum, repo) => sum + (repo.size ?? 0), 0) / 1024;
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="RepoSync home">
          <span className="brand-mark"><Image src={catLogo} alt="" width={22} height={22} priority /></span>
          <span className="brand-name">Repo<span>Sync</span></span>
          <span className="brand-badge">PERSONAL</span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => <NavLink key={item.label} {...item} icon={item.icon as keyof typeof icons} count={user ? item.label === "Public" ? repositoryMetrics[1] : item.label === "Private" ? repositoryMetrics[2] : item.label === "Archived" ? repositoryMetrics[3] : undefined : loading && item.count ? "…" : item.count} />)}
        </nav>

        <div className="sidebar-label section-gap">MANAGE</div>
        <nav className="main-nav" aria-label="Repository management">
          <NavLink label="Bulk delete" icon="trash" href="/bulk-delete" />
          <NavLink label="Deletion history" icon="clock" href="/history" />
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Icon name="lock" size={16} /></span>
            <p>Your token stays on<br />this device.</p>
            <span className="tip-status"><i /> Local only</span>
          </div>
          <NavLink label="Settings" icon="settings" href="/settings" />
          <div className="sidebar-foot"><span className="foot-dot" />LOCAL INSTANCE <span>v0.1.0</span></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Dashboard</strong></div>
          <div className="topbar-right">
            <span className={`connection-pill${user ? " connection-pill-connected" : ""}`}><i /> {user ? `@${user.login}` : loading ? "Connecting…" : "Not connected"}</span>
            <span className="topbar-divider" />
            <a className="avatar" href="/settings" aria-label={user ? `GitHub profile for @${user.login}; open settings` : "Open settings"}>{user ? <Image src={user.avatar_url} alt="" width={28} height={28} unoptimized /> : "?"}</a>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> DASHBOARD NG BISAYA NA VIBE CODER HAHAHA BA IS LIW!</div>
              <h1>Bisakol Ka Boii Hahaha<span className="heading-period">.</span></h1>
              <p className="page-subtitle">Para dali da mag delete og repo sa github. Tapos dali da mag private og public ng repo ba hahaha</p>
            </div>
            <a className="primary-button" href="/settings"><Icon name="plus" size={17} /> E Connect imo GitHub Token <Icon name="arrow" size={15} /></a>
          </div>

          <div className="metrics-grid">
            {metrics.map((metric, index) => <article className="metric-card" key={metric.label}>
              <div className={`metric-icon metric-icon-${index}`}><Icon name={metric.icon} size={18} /></div>
              <div className="metric-label">{metric.label}</div>
              <div className="metric-value">{user ? repositoryMetrics[index] : metric.value}</div>
              <div className="metric-note"><span className="note-dot" />{user ? "Live account data" : metric.note}</div>
            </article>)}
          </div>

          <div className="overview-grid">
            <section className="panel recent-panel">
              <div className="panel-heading">
                <div><h2>Recently deleted</h2><p>Latest repository deletions on this device</p></div>
                <a href="/history" className="text-link">Deletion history <Icon name="chevron" size={14} /></a>
              </div>
              {deletionHistory.length ? <div className="recent-deletions">{deletionHistory.slice(0, 5).map((item) => <div className="recent-deletion-row" key={`${item.full_name}-${item.deleted_at}`}><span className="deletion-mark"><Icon name="trash" size={15} /></span><div><strong>{item.full_name}</strong><span>{new Date(item.deleted_at).toLocaleString()}</span></div><span className="history-status">Deleted</span></div>)}</div> : <div className="empty-state compact-empty"><div className="deletion-empty-icon"><Icon name="clock" size={22} /></div><h3>No recent deletions</h3><p>Repositories you delete with RepoSync will be listed here.</p><a href="/bulk-delete" className="secondary-button">Review repositories <Icon name="arrow" size={14} /></a></div>}
            </section>

            <section className="panel language-panel">
              <div className="panel-heading">
                <div><h2>Languages</h2><p>By repository count</p></div>
                <span className="panel-kicker">OVERVIEW</span>
              </div>
              {languageStats.length ? <div className="language-stats">{languageStats.map(([language, count], index) => <div className="language-stat" key={language}><div><span><i className={`language-dot language-dot-${index}`} />{language}</span><strong>{count}</strong></div><div className="language-bar"><span style={{ width: `${(count / repositoriesWithLanguage) * 100}%` }} /></div></div>)}</div> : <div className="language-empty"><div className="language-rings"><span /><span /><span /><div><Icon name="globe" size={19} /></div></div><h3>{user ? "No languages reported" : "Connect GitHub to see languages"}</h3><p>{user ? "GitHub has not reported a primary language for these repositories." : "See your most common repository languages here."}</p></div>}
              <div className="language-footer"><span><i className="legend-muted" />{repositoriesWithLanguage} repositories with language data</span><span>{Object.keys(languageCounts).length} languages</span></div>
            </section>
          </div>

          <section className="storage-strip">
            <div className="storage-icon"><Icon name="archive" size={19} /></div>
            <div className="storage-copy"><strong>Total repository size</strong><span>{user ? `Combined size reported by GitHub for ${repos.length} repositories.` : "Connect GitHub to calculate the combined repository size."}</span></div>
            <div className="storage-value">{user ? totalStorageMb.toLocaleString(undefined, { maximumFractionDigits: 1 }) : "—"} <span>MB</span></div>
            <span className="storage-info" title="GitHub reports each repository size in kilobytes. This is not an account storage quota.">i</span>
          </section>

          <footer className="page-footer"><span>Made for your repositories<span className="footer-heart"> ·</span> kept on your machine.</span><span><i /> Build By Edgardo</span></footer>
        </div>
      </section>
    </main>
  );
}
