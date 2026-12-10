"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useGitHub } from "./github-provider";
import catLogo from "../../assets/cat.png";

const icons = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
  repo: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9m-7 3v5m-2-2 2 2 2-2" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" transform="translate(-1 -1)" /></>,
  github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.6 1.3 15 3a13 13 0 0 0-7 0C5.4 1.3 3.2 1.6 3.2 1.6a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 7 18v4" transform="translate(2 0)" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
};
type IconName = keyof typeof icons;
function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

const links: { label: string; icon: IconName; href: string; key: string; countKey?: "public" | "private" | "archived" }[] = [
  { label: "Dashboard", icon: "grid", href: "/", key: "dashboard" },
  { label: "All repositories", icon: "repo", href: "/repositories", key: "all" },
  { label: "Public", icon: "globe", href: "/repositories/public", key: "public", countKey: "public" },
  { label: "Private", icon: "lock", href: "/repositories/private", key: "private", countKey: "private" },
  { label: "Archived", icon: "archive", href: "/repositories/archived", key: "archived", countKey: "archived" },
];

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, repos, loading } = useGitHub();

  const counts = {
    public: repos.filter((repo) => !repo.private).length,
    private: repos.filter((repo) => repo.private).length,
    archived: repos.filter((repo) => repo.archived).length,
  };
  const current = pathname === "/" ? "dashboard" : pathname === "/repositories" ? "all" : pathname === "/repositories/public" ? "public" : pathname === "/repositories/private" ? "private" : pathname === "/repositories/archived" ? "archived" : pathname.slice(1);
  const title = links.find((link) => link.key === current)?.label ?? ({ "bulk-delete": "Bulk delete", history: "Deletion history", settings: "Settings" } as Record<string, string>)[current] ?? "Workspace";

  function NavLink({ label, icon, href, active, count }: { label: string; icon: IconName; href: string; active?: boolean; count?: number | string }) {
    return <a href={href} className={`nav-link${active ? " nav-link-active" : ""}`} aria-current={active ? "page" : undefined}>
      <Icon name={icon} size={17} /><span>{label}</span>{count !== undefined && <span className="nav-count">{user ? count : loading ? "…" : "—"}</span>}
    </a>;
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="/" aria-label="RepoSync home"><span className="brand-mark"><Image src={catLogo} alt="" width={22} height={22} priority /></span><span className="brand-name">Repo<span>Sync</span></span><span className="brand-badge">PERSONAL</span></a>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink key="dashboard" label="Dashboard" icon="grid" href="/" active={current === "dashboard"} />
        <NavLink key="all" label="All repositories" icon="repo" href="/repositories" active={current === "all"} />
        <NavLink key="public" label="Public" icon="globe" href="/repositories/public" active={current === "public"} count={counts.public} />
        <NavLink key="private" label="Private" icon="lock" href="/repositories/private" active={current === "private"} count={counts.private} />
        <NavLink key="archived" label="Archived" icon="archive" href="/repositories/archived" active={current === "archived"} count={counts.archived} />
      </nav>
      <div className="sidebar-label section-gap">MANAGE</div>
      <nav className="main-nav" aria-label="Repository management">
        <NavLink label="Bulk delete" icon="trash" href="/bulk-delete" active={current === "bulk-delete"} />
        <NavLink label="Deletion history" icon="clock" href="/history" active={current === "history"} />
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip"><span className="tip-icon"><Icon name="lock" size={16} /></span><p>Your token stays on<br />this device.</p><span className="tip-status"><i /> Local only</span></div>
        <NavLink label="Settings" icon="settings" href="/settings" active={current === "settings"} />
        <div className="sidebar-foot"><span className="foot-dot" />LOCAL INSTANCE <span>v0.1.0</span></div>
      </div>
    </aside>
    <section className="main-panel">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{title}</strong></div><div className="topbar-right"><span className={`connection-pill${user ? " connection-pill-connected" : ""}`}><i />{user ? `@${user.login}` : loading ? "Connecting…" : "Not connected"}</span><span className="topbar-divider" /><a className="avatar" href="/settings" aria-label={user ? `GitHub profile for @${user.login}; open settings` : "Open settings"}>{user ? <Image src={user.avatar_url} alt="" width={28} height={28} unoptimized /> : "?"}</a></div></header>
      {children}
    </section>
  </main>;
}
