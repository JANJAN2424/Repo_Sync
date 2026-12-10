# RepoSync

RepoSync is a local GitHub repository dashboard. It lists repositories visible to a connected account and supports visibility changes, deletion, deletion history, and a portable Windows desktop build.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, then connect a GitHub personal access token in **Settings**. The token is stored in this browser and sent directly to GitHub. Fine-grained tokens need `Metadata: read` to list repositories and `Administration: write` to change visibility or delete repositories. The account must also have admin access to repositories being changed.

## Build the portable Windows app

```bash
npm run build:desktop
```

The portable executable is written to `release/`. Build output is ignored by Git.
