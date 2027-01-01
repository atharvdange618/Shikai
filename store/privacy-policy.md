# Privacy Policy - Shikai

**Last updated:** January 2, 2027

## Overview

This policy covers the Shikai Android app and website. Shikai shows GitHub data without changing your repositories. If you add a token for notifications, you can mark notifications as read on GitHub.

Signing in also asks for write access to your gists, because GitHub has no read-only option and your secret gists don't show without it. Shikai does not use that write access: it never creates, edits, or deletes a gist.

## Data Collection

### Authentication Data

- You can sign in through the Shikai GitHub App or use a GitHub personal access token. Shikai stores the credential you use to sign in in encrypted storage on your device.
- You can add a separate personal access token in Settings for features such as notifications, issue search, Your work and stargazers. Shikai keeps it in the same encrypted storage.

### Cached Data

- Shikai caches data such as repositories, contributions, activity and profile details on your device so you can view it offline.
- Shikai also keeps your watchlist, recent searches and theme choice on your device.

### Notification Alerts (Optional)

- When you enable alerts, Shikai uses your optional access token to check GitHub for participating notifications, such as review requests and mentions. Android schedules these checks at least 15 minutes apart and may run them later.
- Shikai keeps the latest notification timestamp, GitHub’s cache tag, the time and result of the last check, and a flag if GitHub rejects your token.
- Shikai asks Android for permission when you enable alerts and posts them on your device without a push service. An alert can show the thread title and repository name. Opening an individual alert can mark its thread as read on GitHub.

### Crash and Performance Data

- Release builds with diagnostics configured send crash and error reports and sampled performance traces to Sentry. Reports can include errors, stack traces, device and app details, recent activity, and request URLs. A URL can include a GitHub username, repository name or search term.
- Shikai turns off Sentry’s default personal data collection. For JavaScript error reports, Shikai removes request headers and redacts recognized GitHub token formats from selected text fields. The redaction does not cover every field or diagnostic type.
- For server errors and unexpected statuses, Shikai adds the HTTP status and a generalized endpoint to a diagnostic report. It omits expected statuses from this reporting and limits repeats of the same report to once per minute per app process.
- Shikai uses these diagnostics to investigate crashes, errors and performance problems. Development builds disable reporting. Release builds have no in-app switch for Sentry, and Shikai does not enable session replay.

## Data Usage

- Shikai sends credentials directly to GitHub for API requests, including automatic refreshes, widget updates and optional notification checks. When you sign in through the GitHub App, a Cloudflare Worker exchanges your authorization code for a token and returns it to your device. The Worker does not keep an account database or store credentials. Signing in with a personal access token uses GitHub directly.

## Data Sharing

- Sentry processes the diagnostics described above. Shikai is configured to use Sentry’s EU endpoint. Signing out or uninstalling does not delete reports already sent. Sentry retains them under the project’s retention settings.
- On supported release builds, the app checks Expo’s update service and downloads updates when available.
- We do not sell your data.

## Website Preview

- When you choose to render a graph, your browser sends the GitHub username you enter to the [GitHub Contributions API](https://github.com/grubersjoe/github-contributions-api). This third-party service returns public contribution data. The website does not save your username or results, and the Android app does not use this service.
- Your browser saves your theme choice locally. The website loads fonts from Google Fonts and an icon script from jsDelivr on the Story page.

## Website Analytics

- When enabled, Shikai uses its Telemetry service to measure page views, referring URLs, campaign tags, scroll depth, outbound link URLs and page performance. It also records browser and operating system details, language, screen size and approximate location.
- Telemetry uses a random session ID stored in your browser tab and uses no cookies. The server uses your IP address to look up location and, with your browser details, create a pseudonymous visitor ID. It does not store the raw IP address in its database.
- To measure page performance, your browser downloads the Web Vitals library from jsDelivr. jsDelivr receives your IP address and the site's origin.

## Data Security

- Shikai stores credentials on-device using expo-secure-store. Android backup rules exclude that encrypted credential storage.
- Shikai uses HTTPS for its API requests.
- Shikai detects signs of root access and blocks use when its security checks fail.

## Data Deletion

- A successful sign-out clears the credentials and account cache Shikai keeps in the app, including your watchlist and recent searches. It keeps your theme.
- You can remove the separate access token from Settings. To remove a token you used to sign in, sign out.
- Turning alerts off, removing the optional token or signing out stops future alert checks and clears the saved check state. Dismiss alerts that Android already shows from the notification shade.
- Uninstalling removes the app and its local data from that device. Use GitHub settings to revoke the GitHub App’s authorization or delete a personal access token. See [Delete Your Data](https://shikaihq.atharvdange.com/delete-data/) for steps and details about data already sent to Sentry.

## Children's Privacy

Shikai is not directed at children under 13. We do not knowingly collect data from children.

## Changes to This Policy

We publish updates on this page. In the Android app, open **About → Privacy Policy** to find the current version.

## Contact

For questions about this privacy policy, contact:

- [atharvdange618@gmail.com](mailto:atharvdange618@gmail.com)
- [@atharvdangedev](https://x.com/atharvdangedev)
- [atharvdange618](https://github.com/atharvdange618)
