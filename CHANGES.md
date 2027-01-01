# Changelog

## Unreleased

### Security

- **OAuth proxy** rate-limits each client IP to 10 token exchanges per minute. The live Worker is only on `workers.dev`, so the cap is a Workers Rate Limiting binding rather than a zone WAF rule.

## v1.10.3 OTA update 1 (January 2, 2027)

Android update for runtime `1.10.3` on the `production` channel. Update group `0e4da306-1064-4740-ba74-c9146146fad4`. [Update source](https://github.com/atharvdange618/Shikai/commit/648bf46ca59447639bb9ff9d41a6c73bf5bbbb04)

### Improvements

- **Gists permission** is explained on the sign-in screen: Shikai never writes to your gists. The token hint now names the `gist` scope.

## v1.10.3 (January 1, 2027)

**v1.10.3** (Android version code **16**) is available on [Google Play](https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai) and [GitHub](https://github.com/atharvdange618/Shikai/releases/tag/v1.10.3). GitHub APK installs of this release get no OTA updates.

### Features

- **Rotate an access token** in Settings without removing the old one first. The new token has to belong to the signed-in GitHub account.

### Improvements

- **About** links Terms of Service next to Privacy Policy. Those rows keep the external-link mark and drop the leading icons.
- **Sign-out** names what leaves the device. The buttons are Keep signed in and Sign out.
- **Token fields** stay usable when empty, explain a missing token, and can show or hide the pasted value.
- **Settings** no longer shows the development test-alert row now that notification alerts are in production.
- **Launcher icon** returns to the normal Shikai mark. The Christmas adaptive foreground goes with it.
- **Release builds** no longer declare `SYSTEM_ALERT_WINDOW`.
- **Snowfall and Santa hats** are gone. Overview no longer snows, avatars no longer wear hats, and the unused Christmas icon assets are deleted.

## v1.10.2 (December 16, 2026)

**v1.10.2** (Android version code **15**) is available on [Google Play](https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai).

### Features

- **Santa hat icon** for Christmas. The normal icon returns in a later release.
- **What's new dialog** shows what changed once after you update, with larger releases getting their own entry in the app. Settings, Data and About, can reopen the latest one.
- **Christmas snowfall** falls over the Overview screen until December 31, piles up along the top edge of the tab bar, then clears and starts collecting again. Your profile picture wears a Santa hat on Overview, Profile, and Settings. Snow is red in the light theme so it stays visible against a light background. Turn snowfall off under Settings, Appearance, Festive snowfall.

## v1.10.2 OTA update 2 (December 30, 2026)

Android update for runtime `1.10.2` on the `production` channel. Update group `01595fba-c701-463d-83c1-68237d79b5f1`. [Update source](https://github.com/atharvdange618/Shikai/commit/d3fc418cda4b7b43dd55133e5c4691da5e4bdfed)

### Improvements

- **Shared spacing, type, and cards.** Lists, repo screens, and Search now use the same spacing, type, and icon sizes. Light theme cards sit on a white surface. Repo lists and headers still show Public, Private, and Fork.

## v1.10.2 OTA update 1 (December 25, 2026)

Android update for runtime `1.10.2` on the `production` channel. Update group `f6eb4f73-b06f-431b-9848-86a79d2fec12`. [Update source](https://github.com/atharvdange618/Shikai/commit/05cd95228d153836a99bbaa31813f4882163d213)

### Fixes

- **Your Gists list** includes secret gists. The Shikai GitHub App now has the Gists permission, so `GET /gists` can return them. Sign out and sign in again to grant it; an existing session keeps the old token. Token sign-in asks for the `gist` scope. Your own empty list says "No gists" instead of "No public gists".

## v1.10.1 (December 14, 2026)

**v1.10.1** (Android version code **14**) is available on [Google Play](https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai).

### Fixes

- **Play review prompt** no longer crashes the app when Play's review task finishes after you leave the app. The prompt now closes quietly in that case. [Fix](https://github.com/atharvdange618/Shikai/commit/f212447)

## v1.10.1 OTA update 1 (December 15, 2026)

Android update for runtime `1.10.1` on the `production` channel. Update group `b745144e-d15d-4907-8877-0a8f1ac7311b`. [Update source](https://github.com/atharvdange618/Shikai/commit/ed3a9b2511792fd0177a6c001ee6e092c22ff6f5)

- **Christmas snowfall** falls over the Overview screen until December 31. Snow piles up along the top edge of the tab bar, holds, then clears and starts collecting again. Turn it off under Settings, Appearance, Festive snowfall. It stays off on devices with reduced motion turned on. The Santa hat app icon ships separately in the next Play Store build.

## v1.10.1 OTA update 2 (December 16, 2026)

Android update for runtime `1.10.1` on the `production` channel. Update group `9d723ac0-350f-45d0-a156-290c22865552`. [Update source](https://github.com/atharvdange618/Shikai/commit/0ff781d3ccff24ff07812e31596577539d1ff150)

- **Whats-new dialog** is ready for the next Play Store build. It shows once after an update worth announcing, and Settings, Data and About, can reopen it.
- **Santa hat avatars**: your profile picture wears a Santa hat on Overview, Profile, and Settings until December 31.
- **Light theme snow** is red now, falling snow and the snow piled on the tab bar, so both stay visible against a light background.

## v1.10.0 OTA update 5 (December 13, 2026)

Android update for runtime `1.10.0` on the `production` channel. Update group `9bb14934-e7b8-4f35-aa2c-4d30a1d44514`. [Update source](https://github.com/atharvdange618/Shikai/commit/96ed96b2b11a9a8900c398cb9f500fd10f2e89f0)

- **Search** on the repo Issues and Pull Requests screens. Loaded rows filter as you type, then more pages load in the background so matches past the first page surface without scrolling. Words match title, author, labels, exact number, and PR branch names. On very large lists the search stops after 450 loaded rows and says so. [D-054](notes/DECISIONS.md#d-054-issue-and-pull-request-lists-search-by-filtering-loaded-pages-then-sweeping-more-pages-in-the-background)
- **Splash screen** follows your picked theme and is rebuilt around the logo: broken ink strokes rotate into alignment around the disc, vertical kanji and katakana sit on the right edge, SHIKAI letters settle with a FIRST RELEASE tagline and the site line under them, and a vermillion hanko stamp lands as the ready signal. The status line names the real boot phase, and the version sits in the bottom right corner.
- **Overview greeting** stays current when the hour changes while the app is open.
- **Custom licenses** now show as custom instead of a missing license warning.
- **Dracula theme** surface darkens, and the notification badge contrast is fixed.

## v1.10.0 OTA update 4 (December 11, 2026)

Android update for runtime `1.10.0` on the `production` channel. Update group `2956e1bf-250a-44a7-8530-5587ebd7fe66`. [Update source](https://github.com/atharvdange618/Shikai/commit/a839d781c1d029f5959e2356fd4e486b6f8d43a3)

- **Comment bodies** in issue threads and review threads now run the full card width under the author row instead of sitting beside the avatar, and markdown lists indent by 1.5em instead of 2em. Numbered points no longer push text far into the card.
- **Markdown height** is re-measured when the layout settles, instead of once at load. Scrolling no longer crosses long blank gaps after a PR description or comment ends.
- **Checks screens** load check runs again. The Shikai GitHub App gained the Checks read-only permission and existing installations accept it from the permission-update prompt. Until an install accepts, its Checks screens still show legacy status rows only.

## v1.10.0 OTA update 3 (December 10, 2026)

Android update for runtime `1.10.0` on the `production` channel. Update group `fe5e6ed3-a529-4dd2-9208-ca4701b9c3e0`. [Update source](https://github.com/atharvdange618/Shikai/commit/2525df3df1992a1249d3113c083403e7efbed507)

- **Notification alerts** lead with who acted, such as approval or a change request on your pull request, then the repository, number and title, then a plain-text snippet of the latest comment or review. Failed checks name the check and its outcome. When the extra fetch fails, the alert still posts with the reason as its headline. [D-051](notes/DECISIONS.md#d-051-enrich-background-alerts-with-the-latest-comment-review-or-check-run)
- **Notifications tab** rows show the reason and the issue or pull request number next to the repository name.

## v1.10.0 OTA update 2 (December 3, 2026)

Android update for runtime `1.10.0` on the `production` channel. Update group `8d40c8a4-e3f8-4fd7-b1c2-b227c08fddc1`. [Update source](https://github.com/atharvdange618/Shikai/commit/3a8352972e48cc8c79e2416bde90c0541445e318)

- **About** presents the Privacy Policy as one tappable row and uses a single link to the GitHub repository.
- **Contribution graphs** use updated colors in Dracula and GitHub Dark. The Insights chart makes weeks with zero commits easier to see.

## v1.10.0 (November 29, 2026)

**v1.10.0** (Android version code **13**) is available on [Google Play](https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai). It includes the fixes from the v1.9.0 over-the-air updates listed below.

### Features

- **Offline Mermaid diagrams** render on device with Pele. Supported diagrams in cached Markdown no longer need a network download to render. Unsupported diagrams stay readable as source. Nested and indented fences render in the local preview too. [#61](https://github.com/atharvdange618/Shikai/pull/61)

### Fixes

- **Contribution widget** keeps its current data when a refresh fails, handles empty JSON responses without an unhandled rejection, and uses the launcher's dimensions after app and background updates. Resizing redraws the graph instead of leaving tiny cells in a larger widget. [Widget fixes](https://github.com/atharvdange618/Shikai/commit/11a7c38)
- **Release Compare** finds the previous published release across pages, including when you open a release directly from a shared link. [#51](https://github.com/atharvdange618/Shikai/issues/51)
- **Screen headers** apply titles and actions in the route's layout phase. Setup failures now reach the app's error handling. [#52](https://github.com/atharvdange618/Shikai/issues/52)
- **Blame highlighting** uses the file viewer's tokenizer. Multiline syntax keeps its color across commit ranges, with source line numbers and attribution intact. [#53](https://github.com/atharvdange618/Shikai/issues/53)
- **Shared files and folders** open at the linked branch, tag, or commit, including branch names with slashes. Navigation from the linked viewer keeps the resolved revision. [#54](https://github.com/atharvdange618/Shikai/issues/54)
- **Notification alerts** can detect new threads after an empty first poll even when the phone clock is ahead. The poller also repairs older phone-based markers. [#55](https://github.com/atharvdange618/Shikai/issues/55)
- **Credential storage** shows a retry message when Android fails to save or delete a token. If sign-out removes the personal access token but fails to delete the session token, the user can retry while still signed in. [#56](https://github.com/atharvdange618/Shikai/issues/56)
- **Actions runs** load jobs beyond the first 100 within the same run attempt. A failed page leaves the loaded jobs in view. [#57](https://github.com/atharvdange618/Shikai/issues/57)
- **Markdown line links** highlight the exact numbered source line. Links without a source anchor still use the rendered preview. [#58](https://github.com/atharvdange618/Shikai/issues/58)
- **Code and diff gutters** keep line numbers visible when you scroll horizontally with wrapping off. [#59](https://github.com/atharvdange618/Shikai/issues/59)
- **Offline cache** keeps unused queries in memory for the same 24 hours as the persisted cache. API prefetch helpers skip work during known rate limits. [Cache fix](https://github.com/atharvdange618/Shikai/commit/c659799) · [Prefetch fix](https://github.com/atharvdange618/Shikai/commit/ec19db1)
- **Android controls** let you retry failed lists, use larger tap targets, and swipe down to dismiss the release asset sheet. [Android changes](https://github.com/atharvdange618/Shikai/commit/f239f25)

### Build and development

- Android predictive back is enabled for the new v1.10.0 binary. Existing v1.9.0 installs cannot receive this manifest change through an OTA. [Android config change](https://github.com/atharvdange618/Shikai/commit/f239f25)
- Source comment checks now run with lint and in the pre-commit hook. Implementation rationale belongs in the decision log. [Lint change](https://github.com/atharvdange618/Shikai/commit/62bc27f) · [D-047](notes/DECISIONS.md#d-047-store-implementation-rationale-in-adrs-and-ratchet-down-source-comments)

## v1.10.0 OTA update (December 1, 2026)

Production Android update for runtime 1.10.0.

- **Route prefetching** no longer crashes the app when a press lands before the navigation container mounts. Every list screen warms its route on press-in, and that call now fails quietly instead of reaching React Native's fatal error handler. Update group `e11e8904-2179-4fbc-9709-7e5e14b29e37`. [Update source](https://github.com/atharvdange618/Shikai/commit/4c980f6) · [D-050](notes/DECISIONS.md#d-050-route-prefetch-never-throws-when-the-router-is-unbound)

## v1.9.0 OTA updates (November 11, 2026)

Both updates went to the production channel for Android runtime 1.9.0.

- The first update restricts user-written links to web and email URLs, gives widget and PDF requests timeouts, and handles failed sign-in responses before parsing them. It also includes the React Compiler fixes. Update group `7731ce5a-1d63-4ee5-bfb9-4f4b2037081d`. [Update source](https://github.com/atharvdange618/Shikai/commit/0728294)
- The second update hides notification row actions until you swipe the row. This is the active production update group, `32e33960-8744-4718-a53b-e967f7275926`. [Update source](https://github.com/atharvdange618/Shikai/commit/823ee52)

## v1.9.0 (November 7, 2026)

The first Play release since 1.7.0, so Play users also get everything in 1.8.0. No native changes since 1.8.0.

### Features

- **Pull request overview** - A pull request opens on an overview: state, branches, a short check and review summary, the description and the conversation. Files, review threads, commits and checks each open on their own screen, page through large PRs, and show how many items are loaded out of GitHub's total. Back returns to the same scroll position, and an expanded check group stays expanded. A review thread opens on its own screen with its hunk and every reply. A commit's SHA badge copies the full SHA. ([`7e2f36c`](https://github.com/atharvdange618/Shikai/commit/7e2f36c), [`a528c03`](https://github.com/atharvdange618/Shikai/commit/a528c03), [`971a6c2`](https://github.com/atharvdange618/Shikai/commit/971a6c2), D-039)
- **PR tab links** - A github.com link to a PR's files, commits or checks tab opens that screen instead of the overview. ([`675aa2e`](https://github.com/atharvdange618/Shikai/commit/675aa2e))

### Fixes

- **Approvals kept** - A reviewer who approved and later left a comment-only review still shows as approved, as on GitHub. ([`b56d952`](https://github.com/atharvdange618/Shikai/commit/b56d952))
- **Markdown box in a box** - Issue descriptions and comments drew a dark box inside their card. Markdown now takes its card's color, and issue comments use the same layout as review threads. ([`44c7547`](https://github.com/atharvdange618/Shikai/commit/44c7547))
- **Sign-in tab stays open** - After GitHub sign-in, the browser tab now closes on its own. ([`8c1fdcb`](https://github.com/atharvdange618/Shikai/commit/8c1fdcb))

### Under the Hood

- Development builds no longer show a black screen when the dev client opens an SDK 58 launcher link. Release builds were never affected. ([`066a297`](https://github.com/atharvdange618/Shikai/commit/066a297), D-038)
- All 25 React Compiler warnings fixed, and the five rules are errors again. ([`276b580`](https://github.com/atharvdange618/Shikai/commit/276b580), D-036)

## v1.8.0 (November 3, 2026)

Ships as a GitHub APK, not a Play release: this moves the platform under the app and adds no features, so Play stays on 1.7.0. Install it over 1.7.0 the normal way. It can't go out as an OTA update, since an Expo SDK upgrade changes native code.

### Changes

- **Expo SDK 58** - Shikai moves from Expo SDK 54 to 58 and from React Native 0.81 to 0.88, in three hops (54 → 55, 55 → 57, 57 → 58); SDK 56 was skipped on Expo's advice. Nothing in the app's behaviour is meant to change. Cold start on a release build dropped from 911 ms to 667 ms, and memory (PSS) from 266 MB to 236 MB. ([`1bd6e1e`](https://github.com/atharvdange618/Shikai/commit/1bd6e1e), [`30b1ebb`](https://github.com/atharvdange618/Shikai/commit/30b1ebb), [`2601df9`](https://github.com/atharvdange618/Shikai/commit/2601df9), [`de41829`](https://github.com/atharvdange618/Shikai/commit/de41829))

### Fixes

- **Repo health badges did nothing** - The info dots next to "No license", "No topics" and "No README" on a repository header opened no tooltip: the shared tooltip provider was left behind when repo screens moved out of the tab group in June, so those dots had nothing to talk to. They now open their explanation, and only one tooltip is open at a time across the tabs and every detail screen. ([`1067d43`](https://github.com/atharvdange618/Shikai/commit/1067d43))

## v1.7.0 (November 2, 2026)

Needs a new store build: adds the `expo-store-review` native module, and the lockfile moves `expo` to 54.0.38.

### Features

- **Rate Shikai** - On your fifth launch while signed in, Shikai shows Google Play's rating sheet once. You can rate without leaving the app, or dismiss it and never see it again. The old in-app rating card is gone.
- **Readable code files** - Code files fill the screen instead of sitting in a card, with line numbers, a wrap toggle, and syntax colors that match your theme. They open faster too, since Shikai colors them on your phone instead of asking GitHub. A `#L` link marks its line. Files over 5000 lines, and minified files, show without colors. ([`721c770`](https://github.com/atharvdange618/Shikai/commit/721c770), [`adf70ae`](https://github.com/atharvdange618/Shikai/commit/adf70ae))
- **Redesigned Settings** - Settings is four grouped cards: your account at the top, a strip of theme previews, Alerts, and Account with your access token, repo access and sign out. Your theme now survives Clear cache. ([#29](https://github.com/atharvdange618/Shikai/pull/29), [`476d220`](https://github.com/atharvdange618/Shikai/commit/476d220))
- **Redesigned Profile** - Your profile and other people's profiles share one header, and yours lists your recently updated repos. ([#30](https://github.com/atharvdange618/Shikai/pull/30), [`21f9916`](https://github.com/atharvdange618/Shikai/commit/21f9916))
- **Redesigned sign-in** - The sign-in buttons sit at the bottom, in reach of your thumb, with three lines above them on what Shikai does. In token mode the field stays above the keyboard, with a link that opens GitHub's token page with the right scopes ticked. ([#31](https://github.com/atharvdange618/Shikai/pull/31), [`5ea1ddb`](https://github.com/atharvdange618/Shikai/commit/5ea1ddb))
- **Full-screen diffs** - Tapping a changed file in a pull request, commit or comparison opens the whole patch on its own screen, with old and new line numbers, the add and remove column, and the file viewer's Wrap and Copy controls. Shikai colors the patch on your phone instead of asking GitHub, and a review thread draws its hunks natively, so twenty threads no longer mean twenty web views. A large patch stays in memory rather than in the link. A file GitHub sends with no patch, like a binary or a diff over its size limit, says why. ([`792029f`](https://github.com/atharvdange618/Shikai/commit/792029f), [`12de349`](https://github.com/atharvdange618/Shikai/commit/12de349), [`0fdc3f2`](https://github.com/atharvdange618/Shikai/commit/0fdc3f2), [`32ec790`](https://github.com/atharvdange618/Shikai/commit/32ec790))

### Fixes

- **Variable names in markdown code blocks** - Variable names in code blocks, most visibly Python, showed in the string color. They now show in the normal text color, as on GitHub. ([`fdea181`](https://github.com/atharvdange618/Shikai/commit/fdea181))
- **`#L` links into markdown files** - A line link into a README could jump into its first code block. It now scrolls to the line's rough position in the page. ([`b357304`](https://github.com/atharvdange618/Shikai/commit/b357304))
- **Files over 1 MB** - A text file over 1 MB opened as a blank page that said "1 line", because GitHub doesn't send its contents. It now says the file is too large to preview. ([`bdcba07`](https://github.com/atharvdange618/Shikai/commit/bdcba07))
- **Binary files** - Jars, fonts, archives and other binaries opened in the code viewer as noise. They now show a message that Shikai can't preview them. ([`a2f7b50`](https://github.com/atharvdange618/Shikai/commit/a2f7b50))
- **github.com links showed "Page not found"** - Opening a github.com link into Shikai while it was already running showed "Page not found" over the right screen. It now opens the file, PR, issue or profile, and links Shikai has no screen for open in the browser. ([`a42a59d`](https://github.com/atharvdange618/Shikai/commit/a42a59d))
- **Shared links opened Overview** - Sharing a github.com link to Shikai while it was closed opened Overview instead of the shared page. It now opens the page, with Overview behind it. A link shared while signed out opens after you sign in. ([`db6b1fb`](https://github.com/atharvdange618/Shikai/commit/db6b1fb))
- **Alert taps opened Overview** - Tapping an alert while Shikai was closed opened Overview instead of the thread. It now opens the thread, with Overview behind it. ([`0e08dca`](https://github.com/atharvdange618/Shikai/commit/0e08dca))
- **Issue search found nothing** - Your work showed "Nothing here right now" and the Issues tab in Search found nothing, because GitHub's issue search returns no results for the token Shikai gets at sign-in. Both now use your saved personal access token, and ask for one when none is saved. ([#33](https://github.com/atharvdange618/Shikai/pull/33), [`ebad522`](https://github.com/atharvdange618/Shikai/commit/ebad522))
- **Activity out of order** - Recent Activity and the Following feed showed events out of order, because GitHub doesn't send them by date. They now read newest first. ([#34](https://github.com/atharvdange618/Shikai/pull/34), [`d6ad488`](https://github.com/atharvdange618/Shikai/commit/d6ad488))
- **Mark all read offline** - Mark all read while offline left every thread looking read. It now puts them back when the request fails. Lists also show a spinner while the next page loads, and the contribution info icon is easier to tap. ([#32](https://github.com/atharvdange618/Shikai/pull/32), [`82cb261`](https://github.com/atharvdange618/Shikai/commit/82cb261))
- **Pull requests over 30 files** - The changed-files list only ever asked GitHub for one page of 30, so a bigger pull request hid the rest from both the list and the diff screen. It now loads 100 files a page with a "Load more files (N of M)" row, and the header counts come from the pull request itself instead of the pages that have loaded. ([`eb86031`](https://github.com/atharvdange618/Shikai/commit/eb86031))
- **Diff links into big pull requests** - A link to a changed file past the first 100 said "File not found in this diff" on a cold start. It now keeps loading pages until the file turns up, or the pages run out. ([`6a6b99d`](https://github.com/atharvdange618/Shikai/commit/6a6b99d))
- **Cold-start `shikai://` links** - A `shikai://` link that started Shikai landed on Overview, because expo-router made the link the first screen and boot replaced it. It now opens the linked screen with Overview behind it, so Back works, and a link opened while signed out waits for sign-in. Android hands the app the link that created its task on every start, so the screen no longer reopens on every launch, including after Clear cache or when Android restores the app in the background. The dev client's own link no longer shows "Page not found". ([`dc674fe`](https://github.com/atharvdange618/Shikai/commit/dc674fe), [`aa0e6b6`](https://github.com/atharvdange618/Shikai/commit/aa0e6b6), [`e5c0179`](https://github.com/atharvdange618/Shikai/commit/e5c0179))
- **Pale column behind dialogs** - The alert dialog and the release asset menu cast a full-height column through the dimmed backdrop. A modal already draws above the app, so the elevation that caused it is gone. ([`126a254`](https://github.com/atharvdange618/Shikai/commit/126a254))
- **Release asset menu** - The asset sheet floated above the bottom edge with the app showing underneath, because the slide-in animation kept the modal's first frame. It now slides from the bottom edge and replays each time the menu opens. ([`8d2f657`](https://github.com/atharvdange618/Shikai/commit/8d2f657))
- **Slow start and offline sign-out** - Startup waited for GitHub to confirm your token, so the splash stayed up for a network round trip, up to 15 seconds on a bad connection. Opening Shikai offline also signed you out. Shikai now opens as soon as it reads your token from the phone and checks it in the background. Only a token GitHub rejects sends you to sign-in. ([`ef8d517`](https://github.com/atharvdange618/Shikai/commit/ef8d517))

### Changes

- **Themed pull-to-refresh** - The refresh spinner takes its arc and tray from your theme. On a phone in light mode, a dark theme used to draw a white circle behind it. One shared control replaces the 19 copies that could drift, and the repo screen now refreshes its header, stats, activity, languages, contributors, README, releases and latest workflow run from one pull. ([`96673d3`](https://github.com/atharvdange618/Shikai/commit/96673d3))
- **Code is the primary action on a repo** - Code is the filled button and Commits is outlined, as on GitHub. The Commits stat above the bar already opens that list, so two filled buttons competed. ([`31241da`](https://github.com/atharvdange618/Shikai/commit/31241da))
- **Overview header** - The GitHub mark next to your avatar is gone. It opened Shikai's own repo where a GitHub client user expects their profile or the current page, and About already links to it. ([`9c66ee6`](https://github.com/atharvdange618/Shikai/commit/9c66ee6))

### Dependencies

- **Diff highlighting** - `@tanstack/highlight` 1.2.0 parses patches and colors them in JavaScript, with the same palette as the file viewer. JS only. ([`8968fed`](https://github.com/atharvdange618/Shikai/commit/8968fed))
- **Lockfile security fixes** - `npm audit fix` without `--force` brings in `expo` 54.0.38, `undici` 7.30.1, `node-forge` 1.4.2, `follow-redirects` 1.16.2, `wrangler` 4.156.0 and `workerd` 1.20261023.1, plus the ESLint and TypeScript ESLint patches. `expo` ships native code, so this needs a store build either way. ([`9299511`](https://github.com/atharvdange618/Shikai/commit/9299511))
- **Install scripts for esbuild and workerd** - `allowScripts` pins `esbuild@0.28.2` and `workerd@1.20261023.1`, so npm runs their postinstall and fetches the native binaries. Without it, `wrangler dev` and `deploy` break after the audit bump. ([`ad8fe82`](https://github.com/atharvdange618/Shikai/commit/ad8fe82))
- **Unused iOS-only packages** - `expo-blur`, `expo-status-bar` and `expo-symbols` are gone, with the iOS-only branches and dead hooks that came with them. ([`7123b2d`](https://github.com/atharvdange618/Shikai/commit/7123b2d))

### Docs

- **GitHub quirks catalogue** - `notes/GITHUB-QUIRKS.md` lists each API behavior that makes Shikai look broken, with the symptom, cause, a `gh api` command to confirm it and where Shikai handles it. AGENTS.md points there first when a list comes back empty or a call 4xxs. ([`7988dd4`](https://github.com/atharvdange618/Shikai/commit/7988dd4))
- **Contributing and security** - `CONTRIBUTING.md` covers setup, PAT sign-in for dev builds, conventions and the CI checks, with a PR template and Android-specific issue templates. The bug template now points people to Settings for the version, instead of the Profile tab. `SECURITY.md` names the private channel, the scope and a reply window. ([`5ad0a8a`](https://github.com/atharvdange618/Shikai/commit/5ad0a8a), [`a24743e`](https://github.com/atharvdange618/Shikai/commit/a24743e), [`7b4acb4`](https://github.com/atharvdange618/Shikai/commit/7b4acb4))
- **Sponsors** - A GitHub Sponsors link sits in the repo sidebar and the README. ([`70c72d0`](https://github.com/atharvdange618/Shikai/commit/70c72d0))
- **Brand carve-out in the license** - The README and the terms of service say the MIT license does not cover the Shikai name or logo. ([`48e610a`](https://github.com/atharvdange618/Shikai/commit/48e610a), [`8355981`](https://github.com/atharvdange618/Shikai/commit/8355981))
- **README, privacy policy and store listing** - They now match the 1.7.0 redesigns, say what the personal access token is used for, and stop claiming that signing out removes your theme. ([`d723da8`](https://github.com/atharvdange618/Shikai/commit/d723da8), [`591468f`](https://github.com/atharvdange618/Shikai/commit/591468f), [`501b452`](https://github.com/atharvdange618/Shikai/commit/501b452), [`748f559`](https://github.com/atharvdange618/Shikai/commit/748f559))
- **Notes and roadmap** - Architecture, maintenance, roadmap and the PAT notes catch up on 1.6.0 OTA 2 and 1.7.0. ([`dd521cd`](https://github.com/atharvdange618/Shikai/commit/dd521cd), [`20c954e`](https://github.com/atharvdange618/Shikai/commit/20c954e), [`6967a53`](https://github.com/atharvdange618/Shikai/commit/6967a53))
- **Decisions log** - D-029 through D-034 record the theme surviving Clear cache, GitHub API failures reaching Sentry, diffs opening full screen, one themed pull-to-refresh, a launch link opening once, and boot ending before the token check. ([`f9558dd`](https://github.com/atharvdange618/Shikai/commit/f9558dd), [`30619f8`](https://github.com/atharvdange618/Shikai/commit/30619f8), [`24f17ec`](https://github.com/atharvdange618/Shikai/commit/24f17ec), [`96673d3`](https://github.com/atharvdange618/Shikai/commit/96673d3), [`0c9a0f6`](https://github.com/atharvdange618/Shikai/commit/0c9a0f6), [`b56daef`](https://github.com/atharvdange618/Shikai/commit/b56daef))
- **OAuth proxy deploy** - A plain `wrangler deploy`, even from inside `oauth-proxy/`, reads the root `wrangler.jsonc` and deploys the empty web assets worker. The runbook now passes `-c oauth-proxy/wrangler.toml` for both `secret put` and `deploy`. ([`fe1cf02`](https://github.com/atharvdange618/Shikai/commit/fe1cf02))

### Notes

- **API failures in Sentry** - GitHub errors that point at a real problem now reach Sentry. React Query swallows request errors, so none did before, and the monthly check for failures by endpoint had nothing to read. Offline and cancelled requests, and the statuses GitHub sends for ordinary reasons (401, 403, 404, 409, 410, 422, 429, 451), are skipped, each failure is sent at most once a minute, and the endpoint tag drops owners, repos and usernames. Background alert polls and the home screen widget report through the same path. ([`5981501`](https://github.com/atharvdange618/Shikai/commit/5981501), [`e8e5cd2`](https://github.com/atharvdange618/Shikai/commit/e8e5cd2), [`ac3f0d7`](https://github.com/atharvdange618/Shikai/commit/ac3f0d7))

## v1.6.0 OTA update 2 (October 26, 2026)

Shipped over the air to Play Store installs on 1.6.0. GitHub release APKs get this in the next release.

### Features

- **Tappable repo stats** - On a repo, tap Commits to open the commit history, or Forks to see the forks, most starred first, up to GitHub's limit of 12,000. Stars opens the list of people who starred the repo, but only on repos you can push to and with a personal access token saved. GitHub now blocks that list for everyone else, and the token Shikai gets at sign-in can't read it. On other repos, Stars and Watching show the count only. ([`c837573`](https://github.com/atharvdange618/Shikai/commit/c837573), [`36be37f`](https://github.com/atharvdange618/Shikai/commit/36be37f))
- **Tappable profile stats** - On any profile, tap Followers or Following to see those people, and Repositories to open that user's repos. On your own profile, Repositories opens the Repos tab, which also lists your private and org repos. ([`b9b3352`](https://github.com/atharvdange618/Shikai/commit/b9b3352))

## v1.6.0 OTA update (October 26, 2026)

Shipped over the air to Play Store installs on 1.6.0. GitHub release APKs get this in the next release.

### Fixes

- **Missing notification alerts** - GitHub marks a thread read when anything loads the tracking image in its notification email. Some mail apps and scanners load those images within seconds of delivery, so the thread was already read when Shikai checked, and no alert came. Shikai now treats a thread GitHub marked read within 2 minutes of its update as unread. ([`8a06d18`](https://github.com/atharvdange618/Shikai/commit/8a06d18))

## v1.6.0

### Features

- **Repo insights** - A new Insights row on every repo opens commit activity for the past year, the top contributors with lines added and removed, and a punch card of the days and hours people commit. Big repos can take a few seconds the first time while GitHub builds the stats. github.com `/pulse` and `/graphs` links shared into Shikai open it too. ([`1351ff5`](https://github.com/atharvdange618/Shikai/commit/1351ff5), [`01fcbb2`](https://github.com/atharvdange618/Shikai/commit/01fcbb2), [`2d6bef0`](https://github.com/atharvdange618/Shikai/commit/2d6bef0), [`22bde96`](https://github.com/atharvdange618/Shikai/commit/22bde96))

- **Notification alerts** - Turn on Notification alerts in Settings (needs a personal access token) and Shikai checks GitHub about every 15 minutes in the background. It alerts you to review requests, mentions and assignments, up to 3 at a time plus an "N more" summary, and tapping one opens the PR, issue or commit. Android decides the exact timing, so alerts can arrive late when the phone is saving battery. Alerts turn off on sign-out, when you remove the token, or when GitHub rejects it. Needs the 1.6.0 store build. ([`640a3fe`](https://github.com/atharvdange618/Shikai/commit/640a3fe), [`d00477d`](https://github.com/atharvdange618/Shikai/commit/d00477d), [`dfcde54`](https://github.com/atharvdange618/Shikai/commit/dfcde54), [`8686de3`](https://github.com/atharvdange618/Shikai/commit/8686de3), [`c8872d6`](https://github.com/atharvdange618/Shikai/commit/c8872d6), [`dea68ac`](https://github.com/atharvdange618/Shikai/commit/dea68ac))

- **Last alert check** - The Notification alerts row in Settings shows when Shikai last checked GitHub and how it went, so you can tell the background check is running. ([`3fe1551`](https://github.com/atharvdange618/Shikai/commit/3fe1551))

### Fixes

- **Token kept after sign-out** - Signing out left your personal access token on the device, and the next account to sign in on that phone picked it up, along with your notifications. Signing out now deletes it. ([`20b91f3`](https://github.com/atharvdange618/Shikai/commit/20b91f3))
- **Token kept after an expired session** - When your session expired, Shikai kept your personal access token, and whoever signed in next on that phone got it. Sign-in now asks GitHub who owns a stored token and keeps it only for that account. ([`30f012b`](https://github.com/atharvdange618/Shikai/commit/30f012b))

### Changes

- **Commit notifications** - Tapping a commit notification in the Notifications tab now opens the commit, not the repo. ([`dea68ac`](https://github.com/atharvdange618/Shikai/commit/dea68ac))

### Dependencies

- **Background work and notifications** - `expo-background-task` 1.0.10, `expo-task-manager` 14.0.9 and `expo-notifications` 0.32.17, the versions Expo SDK 54 expects. These carry native code, so the version moves to 1.6.0 and this ships as a store build. ([`640a3fe`](https://github.com/atharvdange618/Shikai/commit/640a3fe))
- **React Navigation 7.21** - `bottom-tabs` and `native-stack` 7.21.0, `native` 7.5.1, `elements` 2.9.45. Older `bottom-tabs` used a deprecated `navigate` call and logged a warning on every tab press. JS only, so this can ship as an OTA update. ([`661b019`](https://github.com/atharvdange618/Shikai/commit/661b019))

## v1.5.1

Includes the three 1.5.0 OTA updates below, so GitHub release APK users get those fixes too.

### Dependencies

- **Expo SDK 54 patches** - `expo` 54.0.37, `expo-constants` 18.0.14 and `expo-updates` 29.0.20, the versions SDK 54 expects. `expo` and `expo-updates` ship native code, so this needs a store build. ([`86391e0`](https://github.com/atharvdange618/Shikai/commit/86391e0))
- **Security patches** - `npm audit fix` without `--force` cuts production advisories from 29 (8 high) to 21 (2 high). The rest need the next Expo SDK upgrade. ([`86391e0`](https://github.com/atharvdange618/Shikai/commit/86391e0))

## v1.5.0 OTA update 3 (October 4, 2026)

Shipped over the air to Play Store installs on 1.5.0. GitHub release APKs get this in the next release.

### Fixes

- **Private repos missing from Recent Activity** - GitHub never returns private events to the token Shikai gets at sign-in, even with the Events permission granted. Recent Activity now uses your saved personal access token when you have one, so pushes and other events in your private repos show up. Without a PAT it still shows public activity only. ([`9fa36f7`](https://github.com/atharvdange618/Shikai/commit/9fa36f7))

## v1.5.0 OTA update 2 (October 3, 2026)

Shipped over the air to Play Store installs on 1.5.0. GitHub release APKs get this in the next release.

### Fixes

- **Repo access for org collaborators** - Sign-in only checked that some installation existed. If an org you belong to had Shikai, you were never asked to install it on your own account, and your private repos stayed hidden. Sign-in now looks for an installation on your own account and asks you to set up repo access when it's missing, with a "Skip for now" option for people who only need the org's repos. "Manage repository access" now opens Shikai's install page, since GitHub's installed apps list is empty until you install. ([#18](https://github.com/atharvdange618/Shikai/issues/18), [`5b9b00c`](https://github.com/atharvdange618/Shikai/commit/5b9b00c))
- **Blank screen after GitHub sign-in** - expo-router treated the OAuth redirect as a route to a blank screen and showed it on top of sign-in. Any result that didn't sign you in, like the install prompt or an error, was hidden behind it. The redirect no longer navigates. ([`affd949`](https://github.com/atharvdange618/Shikai/commit/affd949))
- **Stale repo access hint** - After changing repo access on GitHub, the Repos tab kept the old hint for up to 30 minutes. It now refetches when you return to the app. ([`e75a2fd`](https://github.com/atharvdange618/Shikai/commit/e75a2fd))
- **Markdown links** - Relative links to other files in a README or `.md` file showed a blank page, and `#section` links did nothing. In-repo links now open in the file viewer, other links open in the browser, and `#section` links scroll to the heading. ([#19](https://github.com/atharvdange618/Shikai/issues/19), [`ea13be7`](https://github.com/atharvdange618/Shikai/commit/ea13be7))

## v1.5.0 OTA update (October 3, 2026)

Shipped over the air to Play Store installs on 1.5.0. GitHub release APKs don't receive OTA updates, so they get this in the next release.

### Features

- **Repository access** - Shikai is a GitHub App, so it only sees the repos its installation covers. If you picked "Only select repositories", or only installed it on an org, private repos went missing with no way to fix it from the app. The Repos tab now shows a hint when your own installation is missing or limited, and Settings has a "Manage repository access" row that opens GitHub's installation page. Pull to refresh clears the hint after you change access. ([`a62a1e8`](https://github.com/atharvdange618/Shikai/commit/a62a1e8))

## v1.5.0

### Features

- **Actions tab** - A repo's workflow runs, reached from an Actions row on the repo screen that shows the latest run's status. Each run lists its jobs with durations, and tapping a job opens its check run with the log tail. github.com `/actions` and `/actions/runs/{id}` links open these screens too. ([`8251fd6`](https://github.com/atharvdange618/Shikai/commit/8251fd6))
- **Job log tail** - Check runs backed by GitHub Actions show the last 100 lines of the job log in a collapsible section, fetched on first expand. Checks from external CI still link out. ([`d96507d`](https://github.com/atharvdange618/Shikai/commit/d96507d))
- **More discussion replies** - Replies under a discussion comment were capped at 10. A "Show N more replies" row now loads the rest. ([`a385232`](https://github.com/atharvdange618/Shikai/commit/a385232))
- **Blame highlighting** - Blame lines get syntax colors for comments, strings, numbers, and keywords, in the same colors as the file viewer. ([`f2a08ed`](https://github.com/atharvdange618/Shikai/commit/f2a08ed))
- **Exact line on `#L` links** - A shared file link with a line number now scrolls to that exact line instead of an estimate. Markdown files keep the estimate, since their source lines don't map onto rendered text. ([`d65cc4a`](https://github.com/atharvdange618/Shikai/commit/d65cc4a))

### Refactoring

- **Boot flow** - The chain of effects and refs that ran the security check and auth restore in `app/_layout.tsx` is now one reducer in `lib/boot-flow.ts`, with explicit phases and unit tests. That chain had caused two regressions. ([`6ef14fb`](https://github.com/atharvdange618/Shikai/commit/6ef14fb), [`46a80d8`](https://github.com/atharvdange618/Shikai/commit/46a80d8))
- **Run status mapping** - Check runs, workflow runs, and jobs share one status mapping in `lib/run-display.ts`. Queued and cancelled checks now get their own labels. ([`8251fd6`](https://github.com/atharvdange618/Shikai/commit/8251fd6))

### Build

- **Config plugins replace `post-prebuild.js`** - Release signing and ABI splits moved into config plugins, so `npx expo prebuild --clean` is the whole setup and a changed Expo template fails the prebuild. Gradle reads `SHIKAI_KEYSTORE_PASSWORD` at build time, so the password no longer lands in `gradle.properties`. Both plugins skip on EAS. ([`19a0ec6`](https://github.com/atharvdange618/Shikai/commit/19a0ec6))
- **CI** - A GitHub Actions workflow runs lint, typecheck, and tests on every push to `main` and on pull requests. ([`315b13f`](https://github.com/atharvdange618/Shikai/commit/315b13f))

### Docs

- **Maintenance runbook** - `MAINTENANCE.md` covers the monthly checks, Expo SDK upgrade steps, the yearly Play target API check, release steps, and when a change can ship over OTA. ([`6debf23`](https://github.com/atharvdange618/Shikai/commit/6debf23))
- **README** - Documents token sign-in, lists the Actions tab, and adds a CI badge. ([`b19f850`](https://github.com/atharvdange618/Shikai/commit/b19f850), [`5e78530`](https://github.com/atharvdange618/Shikai/commit/5e78530))
- **AGENTS.md** - Corrected stale file names and added a key files table. ([`6b8206f`](https://github.com/atharvdange618/Shikai/commit/6b8206f))

## v1.4.0

### Features

- **Crash and performance reporting** - Released builds now send anonymous crash reports and sampled performance data to Sentry. No PII, no repository contents, no session replay; GitHub tokens are stripped from every report before it is sent. Disabled in development. Privacy policy, README, and the Play data-safety checklist updated to match. ([`472bdaa`](https://github.com/atharvdange618/Shikai/commit/472bdaa))
- **"Your work" dashboard** - Overview sub-screen listing open items that need you: review requests, assignments, authored issues/PRs, and mentions. ([`27c7664`](https://github.com/atharvdange618/Shikai/commit/27c7664))
- **Gist viewer and full repo list** - Browse any user's gists with file contents rendered through `MarkdownRenderer`, and a "See all" link on a profile's Top Repositories opens the complete paginated repo list. ([`999ad95`](https://github.com/atharvdange618/Shikai/commit/999ad95))
- **Commit detail screen** - Tapping a commit anywhere in the app (commits list, PR commits, repo spotlight) opens its message, author, SHA, and full diff. ([`361ca76`](https://github.com/atharvdange618/Shikai/commit/361ca76))
- **Compare two refs** - Shows commits and file diffs between a base and head ref, opened from a compare button on each branch row in the commits screen. ([`abd153e`](https://github.com/atharvdange618/Shikai/commit/abd153e))
- **Releases tab** - Lists a repo's releases; each opens release notes, a compare-to-previous-tag link, and downloadable assets with size and download count. ([`e0b1783`](https://github.com/atharvdange618/Shikai/commit/e0b1783))
- **GitHub URL deep links** - Opening or sharing a github.com link routes straight to the matching in-app screen (repo, issue, PR, commit, compare, release, file, folder) instead of the browser. A shared folder link now also drills into and expands that folder in the file tree, and a shared file link with a `#L10` line number scrolls the file viewer to roughly that line. ([`d4521ca`](https://github.com/atharvdange618/Shikai/commit/d4521ca), [`bfd1a51`](https://github.com/atharvdange618/Shikai/commit/bfd1a51))
- **In-app check annotations** - Tapping a GitHub Actions check run shows its output summary and annotation details in-app instead of linking out. ([`b9d6913`](https://github.com/atharvdange618/Shikai/commit/b9d6913))
- **File history** - A history button in the file viewer shows only the commits that touched that file. ([`ca71081`](https://github.com/atharvdange618/Shikai/commit/ca71081))
- **Blame** - Line-by-line blame view with commit SHA and date in the gutter, tap-through to commit detail. ([`6ba642d`](https://github.com/atharvdange618/Shikai/commit/6ba642d))
- **Discussions viewer** - Browse a repo's Discussions list and read a thread's comments and replies. ([`acbb9d6`](https://github.com/atharvdange618/Shikai/commit/acbb9d6))
- **Review comment diff context** - Each PR review comment thread now shows its diff hunk above the conversation instead of requiring the file diff to be expanded separately. ([`2b863a0`](https://github.com/atharvdange618/Shikai/commit/2b863a0))
- **Timeline events** - Issue and PR screens merge label, state, and cross-reference events into the comment stream in chronological order. ([`d2feb68`](https://github.com/atharvdange618/Shikai/commit/d2feb68))
- **Reactions** - Emoji reaction counts shown under issue bodies and comments on both issue and PR detail screens. ([`dc53f05`](https://github.com/atharvdange618/Shikai/commit/dc53f05))
- **GitHub icon in the Overview header** - A one-tap link to the app's own repository sits next to the avatar on the Overview screen, so it no longer takes a trip through Profile > Settings > About to find it. ([`3c9c1d1`](https://github.com/atharvdange618/Shikai/commit/3c9c1d1))
- **CI and deploy status on the last-commit card** - `CommitSpotlight` shows a status dot (check, x, or clock) rolled up from the commit's check runs and legacy statuses across GitHub Actions, Vercel, Render, Pages, and other external CI. ([`339bbe3`](https://github.com/atharvdange618/Shikai/commit/339bbe3))
- **Token sign-in** - A "Sign in with a token" option on the sign-in screen lets you paste a classic or fine-grained PAT with `repo` and `read:user` scopes to start a session without the browser OAuth flow, giving Play Store reviewers a self-contained login that never hits GitHub's device-verification or 2FA wall. ([`b31dd0e`](https://github.com/atharvdange618/Shikai/commit/b31dd0e))
- **Inline PDF rendering** - The file viewer renders PDFs with `react-native-pdf` instead of routing private-repo download URLs through the Google Docs viewer. Bytes are fetched with RN's own fetch and passed to the viewer as a base64 data URI, since `react-native-blob-util` can't follow GitHub's raw-to-object-storage redirect. ([`b48ed55`](https://github.com/atharvdange618/Shikai/commit/b48ed55))

### Bug Fixes

- **Notifications lag** - Marking a notification, or all of them, read now updates the list instantly instead of waiting on a full refetch of every loaded page. ([`35741ce`](https://github.com/atharvdange618/Shikai/commit/35741ce))
- **Markdown white flash** - PR and issue bodies and comments, the repo README, and the file viewer no longer flash white for a few frames when they open or when the theme is toggled. The WebView stays hidden until its content paints, then fades in. ([`f7944b0`](https://github.com/atharvdange618/Shikai/commit/f7944b0))
- **Narrow-screen layout** - On smaller, low-density screens the contribution graph drew two month labels on top of each other ("AuSept") and the repo action bar clipped the "Commits" label. Month labels now sit on the column that starts each month, and the action bar keeps its button text inside the pill. ([`bf0c986`](https://github.com/atharvdange618/Shikai/commit/bf0c986))
- **GraphQL partial data** - Responses that carry usable data alongside errors (for example a repo with Discussions disabled) are no longer thrown away; only a null `data` field throws. ([`d1d1ec8`](https://github.com/atharvdange618/Shikai/commit/d1d1ec8))

### Refactoring

- **Paginated query hooks** - Nine hooks that each hand-rolled the same `useInfiniteQuery` boilerplate now share a `useInfinitePagedQuery` helper, and the list-plus-search logic behind `useRepos` and `useStarred` moved into a shared `useFilterableRepoList`. ([`93fc5b5`](https://github.com/atharvdange618/Shikai/commit/93fc5b5))
- **Theme tokens** - Removed unused `Duration`, `Easing`, and dead `Shadows.dark` tokens and collapsed `ZIndex` to the tiers actually in use. ([`4a816ca`](https://github.com/atharvdange618/Shikai/commit/4a816ca))
- **About screen** - Trimmed the feature list to headline items. ([`8795f9c`](https://github.com/atharvdange618/Shikai/commit/8795f9c))
- **GitHubApiError** - Dropped a redundant `message` field; `Error` already provides `message` and `super(message)` sets it. ([`e15450c`](https://github.com/atharvdange618/Shikai/commit/e15450c))

### Security

- **axios** - Bumped to 1.20.0, clearing nine advisories (CVE-2026-67312 through 67320): prototype pollution via the request-config clone and several uncontrolled-resource-consumption paths. ([`2b76cb6`](https://github.com/atharvdange618/Shikai/commit/2b76cb6))
- **Markdown webview hardening** - Mermaid diagrams run at `securityLevel: 'strict'` instead of `'loose'` and load from a pinned CDN version. Link taps are intercepted so http(s) URLs open in the system browser instead of navigating the webview in place; `allowUniversalAccessFromFileURLs` dropped and `originWhitelist` narrowed. ([`06d9ced`](https://github.com/atharvdange618/Shikai/commit/06d9ced))
- **Path parameter encoding** - `username`, `threadId`, and `ref` were interpolated into request paths raw while every other call encoded its segments; brought in line. ([`2e295f0`](https://github.com/atharvdange618/Shikai/commit/2e295f0))

### Testing

- **Vitest set up** - First unit test suite in the project: config, a Node setup shim for the `__DEV__` global, and coverage for the GitHub URL parser, the `utils` formatters, the Sentry token scrubber, stored-credential validators, and the event-display mapper. ([`5c44323`](https://github.com/atharvdange618/Shikai/commit/5c44323), [`ce30ab2`](https://github.com/atharvdange618/Shikai/commit/ce30ab2))
- **tsconfig fix for the test runner** - `jsx` sat at the top level of `tsconfig.json`, where `tsc` ignores it; esbuild caught it once the test runner started reading the file. ([`e76df35`](https://github.com/atharvdange618/Shikai/commit/e76df35))

### Docs

- **OAuth proxy rate-limit** - Documented the per-IP rate-limit rule to set in the Cloudflare dashboard for the public POST worker endpoint, plus a pointer comment in the worker itself. ([`bea0171`](https://github.com/atharvdange618/Shikai/commit/bea0171))

### Notes

- After an `eas update`, run `npm run sentry:sourcemaps` so OTA stack traces stay readable. Native build source maps upload automatically through the Sentry Expo plugin.

## v1.3.1

### Features

- **Notifications tab** - Notifications promoted from the profile menu to a top-level tab with an unread count badge. Swipe left on a notification to mark it read. Attention-worthy items (review requests, mentions, assignments) sort to the top. ([`d070d92`](https://github.com/atharvdange618/Shikai/commit/d070d92), [`ab99556`](https://github.com/atharvdange618/Shikai/commit/ab99556), [`ced9aec`](https://github.com/atharvdange618/Shikai/commit/ced9aec))
- **PR detail expansion** - Pull request screens now show file diffs, check runs, requested reviewers, the commit list, and review comments inline. ([`490670a`](https://github.com/atharvdange618/Shikai/commit/490670a))
- **Video playback in file viewer** - Repository files that are videos play in-app. ([`46966ad`](https://github.com/atharvdange618/Shikai/commit/46966ad))
- **Topic search** - Search by topic and tap topic pills on a repo to run a new search. Repo cards render correctly in the Topics tab. ([`f3b4184`](https://github.com/atharvdange618/Shikai/commit/f3b4184), [`cf1c9e2`](https://github.com/atharvdange618/Shikai/commit/cf1c9e2))
- **Recent searches** - Last searches saved to MMKV and shown on the search screen. ([`aaa4789`](https://github.com/atharvdange618/Shikai/commit/aaa4789))
- **Rate limit in Settings** - Settings shows the tracked GitHub rate limit and adds a manual clear-cache button. ([`3c2130b`](https://github.com/atharvdange618/Shikai/commit/3c2130b))
- **OTA restart prompt** - The app asks before restarting on an OTA update instead of auto-reloading. ([`c7641fb`](https://github.com/atharvdange618/Shikai/commit/c7641fb))
- **Scoped error boundaries** - Error boundaries wrap the file viewer and PR/issue detail screens so one failing screen no longer crashes the app. ([`ac6c916`](https://github.com/atharvdange618/Shikai/commit/ac6c916))
- **Retention nudges** - Goal-gradient progress bar on the streak display, a prompt to finish an incomplete profile, and a nudge on the first bookmark. ([`62cb23b`](https://github.com/atharvdange618/Shikai/commit/62cb23b), [`5a617c5`](https://github.com/atharvdange618/Shikai/commit/5a617c5), [`5429026`](https://github.com/atharvdange618/Shikai/commit/5429026))
- **App rating prompt** - Prompts for a store rating after five launches. ([`ebf3e4f`](https://github.com/atharvdange618/Shikai/commit/ebf3e4f))
- **Haptics** - Haptic feedback on pull-to-refresh, tab switch, and bookmark. ([`6281efd`](https://github.com/atharvdange618/Shikai/commit/6281efd))
- **Reduced motion** - Respects the system reduced-motion preference. ([`cd844b8`](https://github.com/atharvdange618/Shikai/commit/cd844b8))
- **Keyboard handling** - `KeyboardAvoidingView` added to screens with text inputs. ([`8a41355`](https://github.com/atharvdange618/Shikai/commit/8a41355))
- **Staggered loading** - Loading sections on the overview fade in with a stagger. ([`999b62c`](https://github.com/atharvdange618/Shikai/commit/999b62c))
- **PAT prompt card** - Overview shows a card explaining the value of adding a Personal Access Token. ([`3282ed2`](https://github.com/atharvdange618/Shikai/commit/3282ed2))
- **Offline polish** - Search degradation messaging, a contribution timestamp, and a brighter offline banner. ([`5c566d4`](https://github.com/atharvdange618/Shikai/commit/5c566d4))

### Bug Fixes

- **Recent activity pagination** - The overview's recent activity list pages past 10 records with a Load more button, and touch scrolling inside it works. ([`45ac2fd`](https://github.com/atharvdange618/Shikai/commit/45ac2fd), [`b33e707`](https://github.com/atharvdange618/Shikai/commit/b33e707))
- **Rate limit enforcement** - The tracked rate limit actually stops requests once reached. ([`12b0d42`](https://github.com/atharvdange618/Shikai/commit/12b0d42))
- **Auth state** - `validateToken` no longer mutates shared auth state. ([`661a7c5`](https://github.com/atharvdange618/Shikai/commit/661a7c5))
- **Duplicate OAuth exchange** - Removed a duplicate OAuth code exchange in the root layout. ([`378b6b0`](https://github.com/atharvdange618/Shikai/commit/378b6b0))
- **Search persistence** - Search queries excluded from disk persistence. ([`4110849`](https://github.com/atharvdange618/Shikai/commit/4110849))
- **Onboarding flag** - `clearAllMMKV` no longer wipes the onboarding-complete flag. ([`0fd2e98`](https://github.com/atharvdange618/Shikai/commit/0fd2e98))
- **Account switch cleanup** - Watchlist and recent searches cleared on account switch. ([`c4ee986`](https://github.com/atharvdange618/Shikai/commit/c4ee986))
- **UI fixes** - Owner name hidden on RepoCard in the repos tab, repo link added to issue detail, owner shown in repo cards, larger hitSlop on small controls, tab bar and card contrast improved, better empty states for pinned repos and the contribution graph. ([`dc0731d`](https://github.com/atharvdange618/Shikai/commit/dc0731d), [`5a649c2`](https://github.com/atharvdange618/Shikai/commit/5a649c2), [`fc84edd`](https://github.com/atharvdange618/Shikai/commit/fc84edd), [`7094fa7`](https://github.com/atharvdange618/Shikai/commit/7094fa7), [`10c8b12`](https://github.com/atharvdange618/Shikai/commit/10c8b12))
- **Play Store badge** - Fixed the badge image link in the README. ([`e7dc982`](https://github.com/atharvdange618/Shikai/commit/e7dc982))
- **versionCode duplication** - Removed the remote `appVersionSource` to stop versionCode duplication in Android builds. ([`a05d4e6`](https://github.com/atharvdange618/Shikai/commit/a05d4e6), [`c69275b`](https://github.com/atharvdange618/Shikai/commit/c69275b))

### Security

- **Keystore password** - Stopped hardcoding the release keystore password. ([`7e0e039`](https://github.com/atharvdange618/Shikai/commit/7e0e039))
- **Security gate** - Token restore and the OAuth exchange run only after the device security check passes. ([`afb8678`](https://github.com/atharvdange618/Shikai/commit/afb8678))

### Refactoring

- **Shared axios client** - PAT auth folded into the shared axios client. ([`9bab0a8`](https://github.com/atharvdange618/Shikai/commit/9bab0a8))
- **Zustand persist** - Watchlist and recent searches backed by zustand persist. ([`4a8f529`](https://github.com/atharvdange618/Shikai/commit/4a8f529))
- **Helper cleanup** - Simplified date formatting helpers and collapsed repeated try/catch in secure-storage. ([`0eec00f`](https://github.com/atharvdange618/Shikai/commit/0eec00f), [`8f91848`](https://github.com/atharvdange618/Shikai/commit/8f91848))
- **Lint** - Cleared all pre-existing lint warnings. ([`34640be`](https://github.com/atharvdange618/Shikai/commit/34640be))

### Build

- **EAS config** - `cli.appVersionSource` set to local in `eas.json`; gradle.properties config plugin for EAS builds; the single gradle.properties patch inlined. ([`74333b0`](https://github.com/atharvdange618/Shikai/commit/74333b0), [`c69275b`](https://github.com/atharvdange618/Shikai/commit/c69275b), [`deed059`](https://github.com/atharvdange618/Shikai/commit/deed059))
- **Fail loudly** - `post-prebuild.js` fails loudly instead of silently degrading the build. ([`248ff4b`](https://github.com/atharvdange618/Shikai/commit/248ff4b))
- **Deps** - Removed a duplicate `expo-video` entry. ([`5ee4b14`](https://github.com/atharvdange618/Shikai/commit/5ee4b14))

### Docs

- **AGENTS.md** - Replaced the global instructions boilerplate with a project-specific guide and added new rules. ([`2632044`](https://github.com/atharvdange618/Shikai/commit/2632044), [`0a26581`](https://github.com/atharvdange618/Shikai/commit/0a26581))
- **Play Store link** - Added to the README and privacy policy. ([`a1f4413`](https://github.com/atharvdange618/Shikai/commit/a1f4413))

### Removed

- **Onboarding screens** - The first-run carousel added earlier in this cycle was removed before release. ([`28ccd0a`](https://github.com/atharvdange618/Shikai/commit/28ccd0a), [`2a59a88`](https://github.com/atharvdange618/Shikai/commit/2a59a88))

---

## v1.3.0

### Features

- **GitHub Contribution Streak Widget** - Android home screen widget displaying your contribution streak. Shows current streak, longest streak, and recent activity. Widget syncs with app theme and updates on data refresh. ([#13](https://github.com/atharvdange618/Shikai/pull/13), [`d82ac9e`](https://github.com/atharvdange618/Shikai/commit/d82ac9e), [`b52038d`](https://github.com/atharvdange618/Shikai/commit/b52038d))
- **OTA Updates** - Silent over-the-air updates via `expo-updates` with EAS build profiles. App checks for updates on launch and applies them transparently without user intervention. ([`213b332`](https://github.com/atharvdange618/Shikai/commit/213b332), [`f6cab90`](https://github.com/atharvdange618/Shikai/commit/f6cab90))
- **SVG and PDF Rendering** - File viewer now supports SVG and PDF files with native rendering. Replaced `VirtualizedCodeViewer` with `MarkdownRenderer` for unified markdown/file display. ([`310427f`](https://github.com/atharvdange618/Shikai/commit/310427f))
- **Item Separators in Saved Repos** - Visual dividers between saved repos for better readability. ([`4b16d78`](https://github.com/atharvdange618/Shikai/commit/4b16d78))
- **Scroll Indicator on Repo Details** - Bouncing chevron hints at README content below the fold. Fades out after scrolling, reappears at top. ([`66fcca6`](https://github.com/atharvdange618/Shikai/commit/66fcca6))
- **Play Store In-App Updates** - Replaced GitHub releases version check with native Play Store update flow via `expo-in-app-updates`. App now checks the Play Store on launch and prompts users to update through the native Play Store overlay.

### Bug Fixes

- **Tooltip behavior** - Tooltips now close on outside press and tab change for cleaner UX. ([`91159f0`](https://github.com/atharvdange618/Shikai/commit/91159f0))
- **OAuth 2FA flow** - Opens OAuth in external browser and handles deep link redirect to survive 2FA authentication flows. ([`a96bdf7`](https://github.com/atharvdange618/Shikai/commit/a96bdf7))
- **Null-safety for file content** - Added null-safety checks for file content responses and proper API type formatting. ([`93d8754`](https://github.com/atharvdange618/Shikai/commit/93d8754))
- **Mermaid diagram loading** - Improved loading with fetch API and loading placeholders for better UX. ([`b0134c1`](https://github.com/atharvdange618/Shikai/commit/b0134c1))
- **TypeScript annotations** - Replaced `any` types with proper TypeScript annotations across codebase. ([`1589ad0`](https://github.com/atharvdange618/Shikai/commit/1589ad0))
- **OTA TypeScript errors** - Resolved expo-updates API type errors for OTA builds. ([`c2db409`](https://github.com/atharvdange618/Shikai/commit/c2db409))
- **App icon assets** - Replaced logo-simple assets with finalized logo-lens design. ([`875c65b`](https://github.com/atharvdange618/Shikai/commit/875c65b))

### Refactoring

- **Repo detail decomposition** - Decomposed repo detail screen into focused sub-components for better maintainability. ([`6643856`](https://github.com/atharvdange618/Shikai/commit/6643856))
- **Utility extraction** - Extracted duplicated utility functions into shared modules. ([`fb0fe52`](https://github.com/atharvdange618/Shikai/commit/fb0fe52))

### UI/UX

- **Responsive Overview screen** - Overview screen now adapts across mobile sizes. ([`11d55a9`](https://github.com/atharvdange618/Shikai/commit/11d55a9))
- **Layout responsiveness** - Enhanced layout proportions and logo sizing. ([`0ead377`](https://github.com/atharvdange618/Shikai/commit/0ead377))

### Chores

- **Language mappings** - Added `.ino` and `.svg` file language mappings for syntax highlighting. ([`c474979`](https://github.com/atharvdange618/Shikai/commit/c474979))
- **Dependency cleanup** - Removed unused syntax highlighter dependency and dead code. ([`afeec04`](https://github.com/atharvdange618/Shikai/commit/afeec04))

### Removed

- **GitHub releases update check** - Removed `useLatestRelease` hook, `VersionCheckBanner` component, and `fetchLatestRelease` API function. Replaced by Play Store in-app updates.

---

## v1.2.0

### Features

- **Personal Access Token Support** - Optional PAT fallback for GitHub App token limitations. Settings screen with token input, validation against GitHub API, and secure storage via `expo-secure-store`. PAT is restored automatically on app restart.
- **Notifications via PAT** - Notifications tab now works with a Personal Access Token that has the `notifications` scope. Notifications bell icon and tab are hidden when no PAT is configured. Mark-as-read operations also use the PAT.
- **Following Activity Feed** - Dedicated feed showing recent activity from users you follow on GitHub. Uses `/users/{username}/received_events` endpoint via PAT. Compact inline preview on Overview dashboard with "See all" navigation. Your own events are filtered out. Requires PAT with `notifications` and `repo` scopes.
- **Following Preview on Overview** - Compact banner above the Activity section showing 1-2 recent events from followed users with actor avatars. Tappable to navigate to the full Following feed. Hidden when no PAT is configured.
- **PAT-gated Features** - Notifications tab, Following feed link, and Following preview are conditionally rendered based on PAT availability. Clean error states on notifications and following feed screens.
- **Custom Theme Engine** - User-selectable themes with 5 palettes: Light, Dark, Tokyo Night, Dracula, and Atom One Dark. Theme picker in profile settings, persistent selection via MMKV. Theme-specific contribution graph colors. Migrated all components from useColorScheme to context-based useTheme hook.
- **Global Search** - New search tab with GitHub Search API integration. Tab switching between repos/users/issues. Fuzzy search, debounced input, eager-load pagination. Result cards with user avatars, navigate in-app to repo or user profile.
- **Notifications-Lite** - GitHub notifications API integration with attention-worthy filtering. Review requests, mentions, and assignments highlighted. All/Unread/Attention filters with mark-all-read. FlashList virtualization with pull-to-refresh. Tap to navigate to issues and PRs.
- **Tab Reorganization** - Consolidated 7 tabs to 4 (Overview, Repos, Search, Profile). Cleaner navigation with focused tab bar.
- **Saved Repos Screen** - Stars and Watchlist merged into a single screen under Profile with tab switcher. Search and filter for both sources.
- **Settings Screen** - Theme, About, and Sign out consolidated into dedicated Settings screen accessed via gear icon in Profile header.
- **Profile Declutter** - Profile now shows: user info, stats, social links, GitHub link, Saved Repos. Notifications bell and Settings gear in header. Compact horizontal hero layout.
- **User Profile Screen** - View any GitHub user's profile - avatar, bio, stats, social links, top repositories. Tappable from search results and contributor lists. Skeleton states and pull-to-refresh.
- **Overview Tab** - Dedicated overview screen with pinned repos, contribution graph with streaks, and activity feed. Separate from the old index route.
- **Keyboard Shortcuts** - `useKeyboardShortcuts` hook with Cmd+1-4 tab switching, Cmd+F search focus, arrow key list navigation, Escape to dismiss. Haptic feedback on all actions.
- **Offline Support** - Network state manager via `@react-native-community/netinfo`. MMKV-backed React Query disk persistence with 24h max age. Offline banner with safe area support. Ephemeral queries excluded from disk cache.
- **Custom Alert System** - Themed `Alert` component replacing native `Alert.alert()`. Consistent styling with the app's design system.
- **Error Boundaries** - `ErrorBoundary` class component wrapping root and tabs layouts. Catches render errors and displays fallback UI with "Go to Home" recovery button.
- **404 Screen** - Custom `+not-found.tsx` with themed design matching the app. Shows "Go to Home" button instead of default Expo Router 404.
- **Flash-Free Navigation** - Delayed native splash hide until app is fully ready (auth + security checks). Added `contentStyle` background to all Stack navigators. Root Stack uses fade animation.
- **Safe Repo ID Encoding** - Replaced fragile `__` repoId encoding with safe `~~` separator across 19 files. Added `encodeRepoId`/`decodeRepoId` utility functions.
- **Sign-Out with Cache Clear** - Sign-out button with confirmation dialog. MMKV cache cleared on both sign-in and sign-out.
- **In-app version check banner** - Dashboard shows a dismissible update banner when a new GitHub release is available. Dismiss state persisted via MMKV.
- **In-app README preview** - MarkdownRenderer component renders README files inline on repo detail screen using GitHub's `/markdown` API with themed CSS. Fixed UTF-8 decoding for Japanese/emoji support.
- **Markdown file viewer** - MarkdownRenderer now renders `.md` files in the file viewer with syntax-highlighted code blocks and copy buttons.
- **Issue and PR detail screens** - In-app detail screens for issues and pull requests with markdown body and comments rendering. Navigates from list screens instead of opening external browser.
- **About page version check** - Interactive update status below version badge on about page. Shows loading spinner, available version pill, or up-to-date checkmark.
- **Markdown image support** - MarkdownRenderer resolves relative image paths to absolute GitHub raw URLs. README images now render correctly in-app.
- **Developer mode override** - Developers with Android dev options enabled can bypass the security block by accepting a risk warning. Root and debugger detection remain hard-blocked. Override persisted via SharedPreferences.
- **Post-build automation** - `npm run prebuild:clean` script auto-restores Android build customizations (ABI splits, R8 minification, resource shrinking) that are wiped by `expo prebuild --clean`.
- **Watchlist for any repo** - Bookmark any repo from anywhere in the app, not just your own. Stars (from GitHub) and Watchlist (local bookmarks) combined in one screen with search and filter.
- **File tree search** - Search within a repo's file tree by filename to quickly locate files.
- **Contribution stats summary** - Streaks and most active day stats displayed alongside the contribution graph.
- **Health badge tooltips** - Tooltips explaining repo health badges (missing license, no topics, etc.) with mutual exclusivity.
- **File viewer virtualization** - Large files rendered via chunk-based FlashList for smooth scrolling.
- **Profile page caching** - Profile data heavily cached with 30 min staleTime for faster tab switches.
- **Beta program links** - README section with Google Form links for beta sign-up and feedback.
- **Activity feed infinite scroll** - Activity feed supports paginated loading as you scroll.
- **Repo details scroll indicator** - Bouncing chevron at the bottom of repo details screen hints that README content is available below. Fades out after scrolling, reappears when scrolling back to top.

### Bug Fixes

- **App icon assets** - Regenerated `icon.png`, `adaptive-icon.png`, and `splash-icon.png` from finalized `logo-lens.svg` instead of the simplified `logo-simple.svg`. Added dark mode splash variant from `logo-lens-dark.svg`. Updated all 25 native Android resources in-place without requiring `expo prebuild`.
- **Splash icon dark mode** - App, sign-in, and about screens now use the dark splash variant in dark mode. `AnimatedSplashScreen`, sign-in, and about components updated to select the correct asset based on color scheme.
- **Responsive Overview screen** - `PinnedRepoCard` width now adapts to screen size (70% of width, clamped 180-260px). `ActivityFeed` height scales with screen (45% instead of fixed 400px). Replaced hardcoded font sizes with theme tokens.
- **Notification navigation routes** - Fixed incorrect `(repo)` route group in notification press handlers. Routes now correctly use `/(app)/repo/` matching the actual file structure.
- **Following feed endpoint** - Fixed 404 error by correcting the API endpoint from non-existent `/user/received_events` to `/users/{username}/received_events`.
- **PAT persistence on boot** - PAT is now loaded from SecureStore independently from the main OAuth token, preventing loss during auth reset cycles.
- **Navigation Overhaul** - Fixed broken file navigation path, eliminated double auth guard race condition, fixed `router.navigate` vs `push` inconsistency for cross-tab navigation.
- **FlashList rendering** - Fixed blank screen when switching between Stars/Watchlist tabs and when clearing search by adding key prop for remount.
- **Splash Screen** - Delayed native splash hide until app is fully ready to prevent flash of white.
- **File Explorer** - Use absolute route path for file viewer navigation instead of relative paths.
- **Repo Detail Back Button** - Always show fallback back button when `canGoBack` is false.
- **Pull-to-Refresh** - Watchlist tab now invalidates repos query on pull-to-refresh.
- **Activity Feed** - Skip initial `onEndReached` to prevent unwanted prefetch on mount.
- **Stars Prefetch** - Limit prefetch to first 3 repos for faster tab load.
- **Tooltip** - Remove undefined `onLayout` prop that caused warnings.
- **List performance** - Pre-built styles, hoisted `isDark`, `overrideItemLayout`/`getItemType` for FlashList virtualization, `drawDistance: 400`, nested ScrollView removal for topics.
- **Shadows useMemo** - Wrapped shadows conditional in useMemo to resolve lint warnings.
- **Contribution graph coloring** - Use GitHub's `contributionLevel` for heatmap coloring instead of count-based thresholds.
- **Sign-in race condition** - Resolve initial data loading race condition on sign-in.
- **Search API** - Use GitHub search API for repos and stars search to find all results instead of local-only filtering.
- **Contribution streak calculation** - Use local date instead of UTC for streak calculations to avoid off-by-one errors.
- **fetchRepoCount errors** - Propagate fetchRepoCount errors instead of silently returning 0.
- **Invalid dates** - Handle invalid dates gracefully, centralize query keys, remove invalid easing values.
- **Commits stale cache** - Include branch in commits query key to prevent stale cached data across branch switches.
- **Back button navigation** - Prevent back button from navigating to sign-in screen.
- **Accessibility** - Address remaining LOW-priority issues and accessibility improvements across components.
- **Palette naming** - Rename `Palette.white` to `Palette.offWhite` to match actual color value.
- **MMKV cache clear** - Clear MMKV cache on both sign-in and sign-out to prevent stale data.
- **Share button** - Repo share button now copies the GitHub URL on Android. Previously used the `url` field which Android ignores.
- **LoadingProgress crash** - Move hooks before early return in LoadingProgress component to prevent render crash.
- **Sign-in screen imports** - Add missing `useMemo` import in sign-in screen.
- **OAuth header** - Remove dual authorization header paths in API functions.
- **Duplicate imports** - Merge duplicate expo-router imports in pull-requests screen.

### Refactoring

- **Repo/User Detail Screens** - Moved out of tabs into dedicated `(app)/repo/` and `(app)/user/` route groups for cleaner navigation stack.
- **Layout Icon Renderers** - Hoisted icon render functions outside component to prevent re-creation on every render.
- **Import Ordering** - Fixed import ordering and formatting across all components for consistency.
- **GitHub-native syntax highlighting** - Replaced highlight.js with GitHub's `pl-*` CSS classes for syntax-colored code blocks. Zero JS dependency.
- **TypeScript strictness** - Enabled `noUnusedLocals` and `noUnusedParameters` in tsconfig.
- **Profile drawer replaced** - Replaced profile drawer with stack navigation for About screen.
- **Activity feed virtualization** - Migrated activity feed from FlatList to FlashList for better performance.
- **Sign-in console cleanup** - Removed all `console.log`/`console.error` debug statements from sign-in flow and API interceptors.

### UI/UX

- **Repo detail cleanup** - Removed card aesthetic, stripped header from README section for seamless reading, moved action bar above README for better navigation.
- **README and ROADMAP professionalized** - Updated docs with structured formatting, star CTA on about page.

### Security

- **Developer options detection** - Narrowed OAuth scopes to read-only access, corrected Android setting key for developer options detection.
- **URL validation** - Validate URLs before opening in browser to prevent open redirect attacks.
- **Path parameter encoding** - Encode all path parameters in REST API URLs to prevent injection.
- **Pending token TTL** - Add TTL to pendingToken to prevent indefinite token retention if install flow is abandoned.
- **OAuth proxy hardening** - Validate client_id and sanitize OAuth proxy response.

### Build

- **ABI splits** - Release builds produce 3 APKs: arm64-v8a (~37MB), x86_64 (~39MB), universal (~82MB).
- **ABI splits for AAB** - Disabled ABI splits for AAB builds to prevent `bundleRelease` conflict.
- **R8 minification and resource shrinking** - Enabled for release builds.
- **Animated WebP disabled** - Saves ~3.4MB per APK.
- **Android build scripts** - Added scripts for assembly and bundling (`assembleRelease`, `bundleRelease`).

### Removed

- **Dead code cleanup** - Removed unused `usePrefetchOnPress` and `useRecentActivity` hooks.
- **Dependency cleanup** - Removed `minisearch` package, replaced with GitHub Search API for accurate results.
