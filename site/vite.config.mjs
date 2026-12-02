import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, normalizePath } from "vite";

import { changelogCodeTheme, renderChangelog } from "./changelog.mjs";
import { readPolicy } from "./policies.mjs";

const path = (name) => fileURLToPath(new URL(name, import.meta.url));
const changelogPage = path("./changelog/index.html");
const entries = [
  path("./index.html"),
  path("./privacy/index.html"),
  path("./delete-data/index.html"),
  path("./terms/index.html"),
  changelogPage,
];
const policies = new Map([
  [normalizePath(entries[1]), path("../docs/index.html")],
  [normalizePath(entries[2]), path("../docs/delete-data.html")],
]);

const header = `<a class="btn skip-link" href="#main">Skip to content</a>
<nav class="site-nav" aria-label="Main navigation"><div class="w">
  <a class="logo" href="/"><img class="mark" src="/assets/icon.png" width="28" height="28" alt="" /><span>Shikai</span><small lang="ja">始解</small></a>
  <div class="links"><a href="/#tour">Product tour</a><a href="/#themes">Themes</a><a href="/changelog/">Changelog</a><a href="https://github.com/atharvdange618/Shikai">GitHub</a></div>
  <a class="btn sm" href="https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai">Get the app</a>
</div></nav>`;

const footer = `<div class="w"><footer>
  <span>MIT. The Shikai name and logo aren’t licensed for forks.</span>
  <nav class="fl" aria-label="Footer navigation"><a href="/privacy/">Privacy Policy</a><a href="/delete-data/">Delete Data</a><a href="/terms/">Terms of Service</a><a href="mailto:atharvdange618@gmail.com">Contact</a><a href="https://x.com/atharvdangedev">Atharv Dange</a></nav>
</footer></div>`;

const sharedHead = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;800&family=Hanken+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<script type="module" src="/src/theme.ts"></script>`;

export default defineConfig({
  appType: "mpa",
  build: { rolldownOptions: { input: entries } },
  plugins: [
    {
      name: "shikai-site-html",
      transformIndexHtml: {
        order: "pre",
        handler(html, context) {
          const page = html
            .replace("</head>", () => sharedHead + "\n</head>")
            .replace("<!-- site-header -->", () => header)
            .replace("<!-- site-footer -->", () => footer);
          const filename = normalizePath(context.filename);
          if (filename === normalizePath(changelogPage)) {
            const { contents, body } = renderChangelog(readFileSync(path("../CHANGES.md"), "utf8"));
            return {
              html: page
                .replace("<!-- changelog-contents -->", () => contents)
                .replace("<!-- changelog-body -->", () => body),
              tags: [{ tag: "style", children: changelogCodeTheme, injectTo: "head" }],
            };
          }

          const source = policies.get(filename);
          if (!source) return page;

          const { title, updated, body, sections } = readPolicy(readFileSync(source, "utf8"));
          const websiteSection =
            filename === normalizePath(entries[1])
              ? [{ id: "website-preview", label: "Website contribution preview" }]
              : [];
          const contents = [...sections, ...websiteSection]
            .map(({ id, label }) => `<li><a href="#${id}">${label}</a></li>`)
            .join("");
          return page
            .replace("<!-- policy-contents -->", () => contents)
            .replace(
              "<!-- policy-title -->",
              () => `<header class="policy-heading"><h1>${title}</h1>${updated}</header>`,
            )
            .replace("<!-- policy-body -->", () => body);
        },
      },
    },
  ],
});
