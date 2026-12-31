import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { escapeHtml } from "@tanstack/highlight/core";
import { defineConfig, loadEnv, normalizePath } from "vite";

import { changelogCodeTheme, renderChangelog } from "./changelog.mjs";
import { renderPolicy } from "./policies.mjs";

const path = (name) => fileURLToPath(new URL(name, import.meta.url));
const changelogPage = path("./changelog/index.html");
const storyPage = path("./story.html");
const privacyPage = path("./privacy/index.html");
const termsPage = path("./terms/index.html");
const notFoundPage = path("./404.html");
const entries = [
  path("./index.html"),
  privacyPage,
  path("./delete-data/index.html"),
  termsPage,
  changelogPage,
  storyPage,
  notFoundPage,
];
const policies = new Map([
  [normalizePath(privacyPage), path("../store/privacy-policy.md")],
  [normalizePath(termsPage), path("../store/terms-of-service.md")],
]);

const header = (isStory) => `<a class="btn skip-link" href="#main">Skip to content</a>
<nav class="site-nav" aria-label="Main navigation"><div class="w">
  <a class="logo" href="/"><img class="mark" src="/assets/icon.png" width="28" height="28" alt="" /><span>Shikai</span><small lang="ja">始解</small></a>
  <div class="links"><a href="/#tour">Product tour</a><a href="/#themes">Themes</a><a href="/#testimonials">Testimonials</a><a href="/story.html"${isStory ? ' aria-current="page"' : ""}>Story</a><a href="/changelog/">Changelog</a><a href="https://github.com/atharvdange618/Shikai">GitHub</a></div>
  <a class="btn sm" href="https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai">Get the app</a>
</div></nav>`;

const footer = `<div class="w"><footer>
  <span>MIT. The Shikai name and logo aren’t licensed for forks.</span>
  <nav class="fl" aria-label="Footer navigation"><a href="/privacy/">Privacy Policy</a><a href="/delete-data/">Delete Data</a><a href="/terms/">Terms of Service</a><a href="mailto:atharvdange618@gmail.com">Contact</a><a href="https://x.com/atharvdangedev">Atharv Dange</a></nav>
</footer></div>`;

const sharedHead = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;800&family=Hanken+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<script type="module" src="/src/site.ts"></script>`;

const initialTheme = `<script>
  const systemTheme = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  let savedTheme;
  try {
    savedTheme = localStorage.getItem("shikai-site-theme");
  } catch {}
  document.documentElement.dataset.theme =
    /^(light|dark|tokyo|dracula|atom)$/.test(savedTheme ?? "") ? savedTheme : systemTheme;
</script>`;

export default defineConfig(({ command, mode }) => {
  const { VITE_TELEMETRY_TENANT_ID, VITE_TELEMETRY_API_KEY } = loadEnv(
    mode,
    path("./"),
    "VITE_TELEMETRY_",
  );
  const telemetry =
    command === "build" && VITE_TELEMETRY_TENANT_ID && VITE_TELEMETRY_API_KEY
      ? `<script defer src="https://usetelemetry.hogyoku.cloud/analytics.js" data-tenant-id="${escapeHtml(VITE_TELEMETRY_TENANT_ID)}" data-api-key="${escapeHtml(VITE_TELEMETRY_API_KEY)}"></script>\n`
      : "";

  return {
    appType: "mpa",
    build: { rolldownOptions: { input: entries } },
    plugins: [
      {
        name: "shikai-site-html",
        transformIndexHtml: {
          order: "pre",
          handler(html, context) {
            const filename = normalizePath(context.filename);
            const page = html
              .replace("<head>", () => "<head>\n" + initialTheme)
              .replace("</head>", () => sharedHead + "\n" + telemetry + "</head>")
              .replace("<!-- site-header -->", () => header(filename === normalizePath(storyPage)))
              .replace("<!-- site-footer -->", () => footer);
            if (filename === normalizePath(changelogPage)) {
              const { contents, body } = renderChangelog(
                readFileSync(path("../CHANGES.md"), "utf8"),
              );
              return {
                html: page
                  .replace("<!-- changelog-contents -->", () => contents)
                  .replace("<!-- changelog-body -->", () => body),
                tags: [{ tag: "style", children: changelogCodeTheme, injectTo: "head" }],
              };
            }

            const source = policies.get(filename);
            if (!source) return page;

            const { heading, contents, body } = renderPolicy(readFileSync(source, "utf8"));
            return page
              .replace("<!-- policy-contents -->", () => contents)
              .replace("<!-- policy-title -->", () => heading)
              .replace("<!-- policy-body -->", () => body);
          },
        },
      },
    ],
  };
});
