<p align="center">
  <img src="https://github.com/atharvdange618/Shikai/blob/main/assets/images/splash-icon.png?raw=true" width="120" alt="Shikai logo">
</p>

<h1 align="center">Shikai</h1>

<p align="center">
  <strong>A read-only GitHub companion for Android.</strong>
</p>

<p align="center">
  <a href="https://github.com/atharvdange618/Shikai/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License"></a>
  <a href="https://github.com/atharvdange618/Shikai/releases"><img src="https://img.shields.io/github/v/release/atharvdange618/Shikai?label=version" alt="Version"></a>
  <a href="https://github.com/atharvdange618/Shikai/actions/workflows/ci.yml"><img src="https://github.com/atharvdange618/Shikai/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/atharvdange618/Shikai/releases"><img src="https://img.shields.io/badge/platform-Android-brightgreen.svg" alt="Platform"></a>
</p>

<p align="center">
  Your repos, your contributions, your activity, presented clearly without the noise of the full GitHub mobile experience.
</p>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai"><img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" width="250" alt="Get it on Google Play"></a>
</p>

<p align="center">
  GitHub's mobile app is built for <em>work</em>. Shikai is built for <em>you</em>.
</p>

---

## Overview

Shikai lets you browse your GitHub repositories, contributions, and activity on Android.

<table>
  <tr>
    <td><img src="https://img.shields.io/badge/-Dashboard-blueviolet?style=flat-square" alt="Dashboard"> Pinned repos, contribution graph with streaks, and a live activity feed</td>
    <td><img src="https://img.shields.io/badge/-Repositories-blue?style=flat-square" alt="Repos"> Browse repos with filters, file trees, syntax highlighting, and health badges</td>
  </tr>
  <tr>
    <td><img src="https://img.shields.io/badge/-Search-green?style=flat-square" alt="Search"> Global search across repos, users, issues, and topics</td>
    <td><img src="https://img.shields.io/badge/-Profile-orange?style=flat-square" alt="Profile"> Your GitHub card with stats, social links, recently updated repos, and saved repos</td>
  </tr>
</table>

---

## Screenshots

Take a look at Shikai before you install: **[View Screenshots on Google Drive](https://drive.google.com/drive/folders/1dKMHCwih0Yz0xiURWmrEhmi5Uzm-9iNS?usp=sharing)**

---

## App page

[shikaihq.atharvdange.com](https://shikaihq.atharvdange.com)

---

## Features

### Core

| Feature                | Description                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Overview Dashboard** | Pinned repos, contribution graph with streaks, live activity feed, following preview, and Your work: review requests, assignments, authored issues and pull requests, and mentions                                                                                                                                                                                                                                                             |
| **Repository Browser** | File trees with blame and per-file history, syntax highlighting, releases, discussions, repo insights (commit activity, top contributors, punch card), compare-two-refs, Actions workflow runs with job logs, PR detail with full-screen diffs, checks, reviewers, commits, and review comments with diff context, issue/PR timelines and reactions, a branch selector, and tappable stats that open the commit history, forks, and stargazers |
| **Global Search**      | Search across repos, users, issues, and topics with debounced input, recent searches, and eager pagination. Issue results need a personal access token                                                                                                                                                                                                                                                                                         |
| **User Profiles**      | View any GitHub user's profile with avatar, bio, and top repositories. Tap Followers, Following, or Repositories to open those lists                                                                                                                                                                                                                                                                                                           |
| **Android Widget**     | Home screen widget showing contribution streak with longest streak and recent activity                                                                                                                                                                                                                                                                                                                                                         |

### Personal Access Token

Optional PAT support unlocks features beyond the GitHub App token:

| Feature            | Required Scopes              |
| ------------------ | ---------------------------- |
| **Notifications**  | `notifications`              |
| **Following Feed** | `repo` (adds private events) |
| **Stargazers**     | `repo`                       |
| **Issue Search**   | `repo`                       |

GitHub only shows a repo's stargazers to people who can push to it, and the sign-in token can't read that list, so Stars opens it only on your own repos with a token saved. GitHub also returns no issue search results for the sign-in token, so Your work and the Issues tab in Search ask for a token when none is saved.

With a token set, Notifications becomes a top-level tab with an unread count badge. Swipe a notification left to mark it read; review requests, mentions, and assignments sort to the top.

Turn on **Notification alerts** in Settings and Shikai checks GitHub about every 15 minutes in the background, then alerts you to review requests, mentions, and assignments. Each alert names who acted and shows the repository, number and title, with a short quote of the latest comment or review when Shikai could fetch one. Tapping an alert opens the PR, issue, or commit. Android sets the exact timing, so alerts can arrive late when the phone saves battery. The alerts row shows when Shikai last checked.

Tokens are validated, stored securely in `expo-secure-store`, and used only for direct GitHub API calls.

### Themes

Choose from 5 palettes, each with unique contribution graph colours:

|      Light       |       Dark       |  Tokyo Night  |   Dracula    | Atom One Dark  |
| :--------------: | :--------------: | :-----------: | :----------: | :------------: |
| Clean and bright | Easy on the eyes | Neon-inspired | Rich purples | Warm and muted |

Pick your favourite from Profile > Settings > Appearance. Selection persists across app restarts and survives Clear cache.

### Offline Support

Network state detection with MMKV-backed disk persistence. The app works offline with data cached in the last 24 hours and shows a banner when you're disconnected. Ephemeral queries are excluded from disk cache.

### Additional Features

This guide describes the current source. See which changes are in each release in the [changelog](CHANGES.md).

- **OTA Updates** - Over-the-air updates via expo-updates. The app checks on launch and asks before restarting to apply an update.
- **File Viewer** - Shikai highlights code on-device and keeps line numbers visible when you scroll horizontally with wrapping off. Blame uses the same syntax highlighting and maps each source line to its commit. Markdown, SVG, PDF, and video previews are also available.
- **Full-Screen Diffs** - Tap a changed file in a pull request, commit, or comparison to read its patch with pinned old and new line numbers, a wrap toggle, and a copy button. Large pull requests load up to 100 files per page.
- **Release comparisons** - Open a release and compare it with the previous published release, even if you opened it from a shared link or its predecessor is on another page.
- **Actions jobs** - Load more jobs in large workflow runs. Each page stays on the same run attempt, and a failed page can be retried.
- **Play Store Updates** - Native in-app update prompt when a new release is on the Play Store
- **Haptics** - Feedback on pull-to-refresh, tab switch, and bookmark
- **Reduced Motion** - The Overview fade-in and tab icon animations turn off when the system reduced-motion setting is on
- **Rate Shikai** - On your fifth launch while signed in, Play Store installs show Google Play's rating sheet once
- **Error Recovery** - Error boundaries around the root, tabs, file viewer, and PR/issue screens, with a custom 404 screen
- **Repository Access** - The Repos tab tells you when Shikai can only see some of your repos, and Settings links to GitHub's page for choosing which ones it can read
- **Saved Repos** - Bookmark any repo. Stars and Watchlist combined in one screen with search and filter
- **Markdown Preview** - README and markdown files rendered inline with syntax-highlighted code blocks
- **GitHub URL Deep Links** - Shared file and folder links preserve the branch, tag, or commit. File links with a `#L10` anchor highlight that exact source line, including in Markdown files. Markdown links without a line anchor open the rendered preview.

---

## Getting Started

1. Open Shikai and tap **Sign in with GitHub**
2. Authorize the app. Access to your code, issues and pull requests is read-only. The one write permission is Gists, which Shikai [never uses to write](#security)
3. Choose which repositories Shikai can read, or skip for now
4. Your dashboard loads instantly
5. Optionally, add a PAT in Profile > Settings > Account > Access token for notifications, your work, and issue search

No browser handy, or GitHub's device verification getting in the way? Use **Sign in with a token** instead: paste a classic or fine-grained PAT with `repo`, `read:user` and `gist` scopes to start a session directly. The `gist` scope is what lets your own Gists list include secret gists.

---

## Security

Shikai takes security seriously:

- **Read-only repositories** - Browse your repos without changing them. With a notification token, you can mark notifications as read.
- **Unused Gists write permission** - GitHub has no read-only Gists permission, and secret gists don't show without it, so sign-in asks for write access. Shikai never uses it to write: it does not create, edit or delete gists.
- **Secure token exchange** - OAuth codes are exchanged for tokens by a Cloudflare Worker proxy, so the client secret never ships inside the app
- **On-device encryption** - Tokens stored with `expo-secure-store` (Keychain/Keystore)
- **Root/debugger detection** - Blocks usage on compromised environments
- **Crash reporting** - Configured release builds send crash and performance diagnostics to Sentry. See the [privacy policy](store/privacy-policy.md) for what reports can contain.
- **Cache hygiene** - Completing sign-in or sign-out clears account data from the local cache and keeps your theme. Shikai shows a retry message if it cannot save or remove credentials.

Developer mode is blocked by default on release builds. Developers can override this after accepting a risk warning.

---

## Built With

| Layer          | Technologies                               |
| -------------- | ------------------------------------------ |
| **Framework**  | React Native, Expo, TypeScript             |
| **State**      | React Query, Zustand, MMKV                 |
| **UI**         | Reanimated, FlashList                      |
| **APIs**       | GitHub REST & GraphQL, GitHub OAuth (PKCE) |
| **Updates**    | expo-updates (OTA), EAS Build              |
| **Infra**      | Cloudflare Workers                         |
| **Monitoring** | Sentry (crash and performance reporting)   |

---

## Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change, then see [CONTRIBUTING.md](CONTRIBUTING.md) for setup and PR guidelines.

## Support

Shikai is free with no ads. If it saves you time, you can [sponsor its development on GitHub](https://github.com/sponsors/atharvdange618).

## License

MIT. The license covers the code only. The Shikai name and logo are not licensed for use in forks or derived apps.

---

<p align="center">
  Built by <a href="https://x.com/atharvdangedev">Atharv Dange</a>
</p>
