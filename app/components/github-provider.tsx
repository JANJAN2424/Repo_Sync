"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type GitHubUser = { login: string; avatar_url: string; name: string | null };
export type GitHubRepo = { id: number; name: string; full_name: string; description: string | null; html_url: string; private: boolean; archived: boolean; updated_at: string; stargazers_count: number; language: string | null; size: number };
export type DeletedRepository = { full_name: string; deleted_at: string };

type GitHubContextValue = {
  token: string;
  user: GitHubUser | null;
  repos: GitHubRepo[];
  deletionHistory: DeletedRepository[];
  loading: boolean;
  error: string;
  connect: (token: string) => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
  deleteRepository: (fullName: string) => Promise<void>;
  updateRepositoryVisibility: (fullName: string, isPrivate: boolean) => Promise<void>;
};

const STORAGE_KEY = "repokeeper.github-token";
const HISTORY_KEY = "repokeeper.deletion-history";
const HISTORY_RETENTION_MS = 3 * 24 * 60 * 60 * 1000;
const GitHubContext = createContext<GitHubContextValue | null>(null);

function removeExpiredHistory(history: DeletedRepository[], now = Date.now()) {
  const cutoff = now - HISTORY_RETENTION_MS;
  return history.filter((item) => {
    const deletedAt = Date.parse(item.deleted_at);
    return Number.isFinite(deletedAt) && deletedAt >= cutoff;
  });
}

async function github<T>(path: string, token: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" },
    });
  } catch {
    throw new Error("Could not reach GitHub. Check your internet connection and whether your network allows api.github.com.");
  }
  if (!response.ok) {
    const details = await response.json().catch(() => ({})) as { message?: string };
    const reason = details.message ? ` GitHub says: ${details.message}` : "";
    if (response.status === 401) throw new Error(`GitHub rejected this token. Check that it is active and copied correctly.${reason}`);
    if (response.status === 403) throw new Error(`GitHub denied access. Check token permissions, repository access, organization approval, or API rate limits.${reason}`);
    throw new Error(`GitHub request failed (${response.status}).${reason}`);
  }
  return response.json() as Promise<T>;
}

export function GitHubProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [deletionHistory, setDeletionHistory] = useState<DeletedRepository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAccount = useCallback(async (accessToken: string, saveToken: boolean) => {
    setLoading(true);
    setError("");
    try {
      const account = await github<GitHubUser>("/user", accessToken);
      const allRepos: GitHubRepo[] = [];
      for (let page = 1; ; page += 1) {
        const batch = await github<GitHubRepo[]>(`/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization&page=${page}`, accessToken);
        allRepos.push(...batch);
        if (batch.length < 100) break;
      }
      if (saveToken) window.localStorage.setItem(STORAGE_KEY, accessToken);
      setToken(accessToken);
      setUser(account);
      setRepos(allRepos);
    } catch (cause) {
      if (saveToken || (cause instanceof Error && cause.message.startsWith("GitHub rejected this token"))) window.localStorage.removeItem(STORAGE_KEY);
      setToken("");
      setUser(null);
      setRepos([]);
      setError(cause instanceof Error ? cause.message : "Could not connect to GitHub.");
      throw cause;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) void loadAccount(stored, false).catch(() => undefined);
    try {
      const history = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? "[]") as DeletedRepository[];
      const recentHistory = removeExpiredHistory(Array.isArray(history) ? history : []);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(recentHistory));
      setDeletionHistory(recentHistory);
    } catch {
      setDeletionHistory([]);
      window.localStorage.removeItem(HISTORY_KEY);
    }
  }, [loadAccount]);

  const connect = useCallback(async (accessToken: string) => loadAccount(accessToken.trim(), true), [loadAccount]);
  const refresh = useCallback(async () => {
    if (token) await loadAccount(token, false);
  }, [loadAccount, token]);
  const deleteRepository = useCallback(async (fullName: string) => {
    if (!token) throw new Error("Connect GitHub before deleting repositories.");
    const [owner, repository] = fullName.split("/");
    if (!owner || !repository) throw new Error("Invalid repository name.");
    const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`, {
      method: "DELETE",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" },
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({})) as { message?: string };
      const reason = details.message ? ` GitHub says: ${details.message}` : "";
      if (response.status === 403) throw new Error(`GitHub refused to delete ${fullName}.${reason} Check that your token has Administration: write (fine-grained) or delete_repo (classic), and that your account has admin access. Organization policies can also block deletion.`);
      if (response.status === 404) throw new Error(`${fullName} was not found or this token cannot access the repository.${reason}`);
      throw new Error(`Could not delete ${fullName} (GitHub ${response.status}).${reason}`);
    }
    const record = { full_name: fullName, deleted_at: new Date().toISOString() };
    setRepos((current) => current.filter((repo) => repo.full_name !== fullName));
    setDeletionHistory((current) => {
      const updated = removeExpiredHistory([record, ...current]);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [token]);
  const updateRepositoryVisibility = useCallback(async (fullName: string, isPrivate: boolean) => {
    if (!token) throw new Error("Connect GitHub before changing repository visibility.");
    const [owner, repository] = fullName.split("/");
    if (!owner || !repository) throw new Error("Invalid repository name.");
    const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`, {
      method: "PATCH",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
      body: JSON.stringify({ private: isPrivate }),
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({})) as { message?: string };
      const reason = details.message ? ` GitHub says: ${details.message}` : "";
      if (response.status === 403 || response.status === 422) throw new Error(`GitHub could not change ${fullName} visibility.${reason} Check your repository admin access, token Administration: write permission, and any organization visibility policies.`);
      if (response.status === 404) throw new Error(`${fullName} was not found or this token cannot access it.${reason}`);
      throw new Error(`Could not update ${fullName} visibility (GitHub ${response.status}).${reason}`);
    }
    const updated = await response.json() as GitHubRepo;
    setRepos((current) => current.map((repo) => repo.full_name === fullName ? { ...repo, ...updated, private: updated.private } : repo));
  }, [token]);
  const disconnect = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setToken(""); setUser(null); setRepos([]); setError("");
  }, []);
  const value = useMemo(() => ({ token, user, repos, deletionHistory, loading, error, connect, disconnect, refresh, deleteRepository, updateRepositoryVisibility }), [token, user, repos, deletionHistory, loading, error, connect, disconnect, refresh, deleteRepository, updateRepositoryVisibility]);
  return <GitHubContext.Provider value={value}>{children}</GitHubContext.Provider>;
}

export function useGitHub() {
  const context = useContext(GitHubContext);
  if (!context) throw new Error("useGitHub must be used within GitHubProvider");
  return context;
}
