# RepoSync

RepoSync is a local desktop-friendly dashboard for managing GitHub repositories. It connects to GitHub with a personal access token and lets you browse repositories, change their visibility, delete one or several repositories, and review deletion history.

## What it does

- Shows all repositories the connected token can access, with separate Public, Private, and Archived views.
- Displays repository counts, primary language summaries, reported repository sizes, and recent deletion activity on the dashboard.
- Changes a repository between public and private after confirmation.
- Deletes individual repositories or a selected group after confirmation.
- Keeps deletion history in the current browser.
- Builds as a portable Windows application or runs as a local web app.

RepoSync currently manages repositories through GitHub's API. It does not yet clone repositories or perform Git fetch, pull, or push operations on local folders.

## Requirements

- Node.js 20.9 or newer
- npm
- A GitHub account and personal access token

## Run the web app

From the project folder, run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). In RepoSync, go to **Settings**, paste your token, and choose **Connect GitHub**. Repository data loads after the token is validated.

## Run on Windows

Double-click `Run-RepoSync.bat`. It starts the local server and opens RepoSync in your browser. The batch file can also be copied to the Desktop; it will look for the project folder at the configured path.

To build a portable Windows executable, run:

```bash
npm run build:desktop
```

The executable is created under `release/`. This build downloads Electron and Windows packaging components, so an internet connection is needed. The generated `release/` folder is excluded from Git.

## GitHub token permissions

Use a fine-grained personal access token when possible:

- **List repositories:** grant `Metadata: read` and select the repositories the token should access. Private repositories must be included in the token's repository selection.
- **Change visibility or delete repositories:** grant `Administration: write`. Your GitHub account must also have admin access to the repository. Organization policies may block these actions.

For a classic personal access token, the `repo` scope is needed to access private repositories. Deletion also requires `delete_repo`.

If a private repository is missing, check the token's resource owner and repository selection. If a delete or visibility change fails with `403`, check permissions, account access, organization policy, and the GitHub response shown by RepoSync.

## Token and history storage

The token is stored in this browser's local storage and requests go directly from the client to GitHub. RepoSync does not send the token to a RepoSync server. Deletion history is also stored locally in this browser; it is not synced to GitHub or other devices. Use **Disconnect** in Settings to remove the saved token from this browser.

## Project structure

- `app/dashboard.tsx` — Dashboard
- `app/repositories/` — All, public, private, and archived repository views
- `app/bulk-delete/` — Bulk deletion
- `app/history/` — Local deletion history
- `app/settings/` — GitHub token connection
- `app/components/github-provider.tsx` — GitHub API requests and browser state
- `electron/` — Windows desktop shell
- `assets/` — RepoSync cat logo and icon
