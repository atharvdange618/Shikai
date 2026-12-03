import { syncTheme } from "./theme";

const pages = new Set(["/", "/story.html", "/changelog/", "/privacy/", "/delete-data/", "/terms/"]);
const styles = 'style, link[rel="stylesheet"]';
const metadata =
  'link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]';
let pageLifecycle = new AbortController();
let displayedPage = pageAddress(new URL(location.href));

function pageAddress(url: URL) {
  return url.pathname + url.search;
}

function pageModule(main: HTMLElement) {
  switch (main.dataset.page) {
    case "home":
      return import("./home").then(({ mountHome }) => mountHome);
    case "story":
      return import("./story").then(({ mountStory }) => mountStory);
    default:
      return Promise.resolve(undefined);
  }
}

function revealPage(main: HTMLElement, signal: AbortSignal) {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  ) {
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    }
  });
  document.documentElement.classList.add("reveal");
  for (const element of main.querySelectorAll(".rv")) observer.observe(element);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}

function preloadSheet(link: HTMLLinkElement, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    link.media = "not all";
    const ready = new AbortController();
    const options = { once: true, signal: ready.signal };
    function finish(error?: Error) {
      ready.abort();
      if (error) reject(error);
      else resolve();
    }
    link.addEventListener("load", () => finish(), options);
    link.addEventListener(
      "error",
      () => finish(new Error("Page stylesheet failed to load.")),
      options,
    );
    signal.addEventListener(
      "abort",
      () => finish(new Error("Page stylesheet load cancelled.")),
      options,
    );
    document.head.append(link);
  });
}

async function showPage(url: URL, navigationSignal: AbortSignal) {
  const signal = AbortSignal.any([navigationSignal, AbortSignal.timeout(8000)]);
  const response = await fetch(pageAddress(url), { signal });
  if (!response.ok || new URL(response.url).origin !== location.origin) {
    throw new Error("Page request failed.");
  }

  const next = new DOMParser().parseFromString(await response.text(), "text/html");
  const main = document.querySelector<HTMLElement>("main#main");
  const nextMain = next.querySelector<HTMLElement>("main#main");
  if (!main || !nextMain) throw new Error("Page content is missing.");

  const existing = new Set(
    document.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>(styles),
  );
  const incoming = new Map<HTMLLinkElement | HTMLStyleElement, string>();
  const sheets: Promise<void>[] = [];
  try {
    for (const node of next.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>(styles)) {
      if (node instanceof HTMLLinkElement) {
        const href = new URL(node.getAttribute("href") ?? "", response.url).href;
        const reused = [...existing].find(
          (current) => current instanceof HTMLLinkElement && current.href === href,
        );
        if (reused) {
          existing.delete(reused);
          continue;
        }
        const link = document.importNode(node, true);
        link.href = href;
        incoming.set(link, node.media);
        sheets.push(preloadSheet(link, signal));
      } else {
        incoming.set(document.importNode(node, true), "");
      }
    }
    const [mount] = await Promise.all([pageModule(nextMain), ...sheets]);
    signal.throwIfAborted();

    pageLifecycle.abort();
    pageLifecycle = new AbortController();
    for (const node of existing) node.remove();
    for (const [node, media] of incoming) {
      if (node instanceof HTMLLinkElement) node.media = media;
      else document.head.append(node);
    }
    main.replaceWith(nextMain);
    document.title = next.title;
    for (const node of document.head.querySelectorAll(metadata)) node.remove();
    document.head.append(...next.head.querySelectorAll(metadata));
    const storyLink = document.querySelector('.site-nav a[href="/story.html"]');
    if (nextMain.dataset.page === "story") {
      storyLink?.setAttribute("aria-current", "page");
    } else {
      storyLink?.removeAttribute("aria-current");
    }
    displayedPage = pageAddress(url);
    syncTheme();
    mount?.(nextMain, pageLifecycle.signal);
    revealPage(nextMain, pageLifecycle.signal);
    nextMain.focus({ preventScroll: true });
  } catch (error) {
    for (const node of incoming.keys()) node.remove();
    throw error;
  }
}

const initialPage = document.querySelector<HTMLElement>("main#main");
if (initialPage) {
  const { signal } = pageLifecycle;
  syncTheme();
  revealPage(initialPage, signal);
  void pageModule(initialPage).then((mount) => {
    if (!signal.aborted) mount?.(initialPage, signal);
  });
}

window.navigation?.addEventListener("navigate", (event) => {
  const url = new URL(event.destination.url);
  if (
    !event.canIntercept ||
    event.navigationType === "reload" ||
    event.downloadRequest !== null ||
    event.formData !== null ||
    url.origin !== location.origin ||
    !pages.has(url.pathname) ||
    pageAddress(url) === displayedPage
  ) {
    return;
  }

  event.intercept({
    focusReset: "manual",
    async handler() {
      try {
        await showPage(url, event.signal);
      } catch {
        if (!event.signal.aborted) location.reload();
      }
    },
  });
});
