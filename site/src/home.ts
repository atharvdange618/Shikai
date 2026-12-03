import {
  contributionStreaks,
  dateKey,
  dayMs,
  githubUsername,
  readContributions,
} from "./contributions";
import { initProductTour } from "./tour";

export function mountHome(main: HTMLElement, signal: AbortSignal) {
  const canvas = requireElement(main.querySelector<HTMLCanvasElement>("#iso"));
  const graphContainer = requireElement(canvas.parentElement);
  const context = canvas.getContext("2d");
  const stats = requireElement(main.querySelector<HTMLElement>("#iso-stats"));
  const form = requireElement(main.querySelector<HTMLFormElement>("#graph-lookup"));
  const input = requireElement(main.querySelector<HTMLInputElement>("#lk-in"));
  const submit = requireElement(main.querySelector<HTMLButtonElement>("#lk-go"));
  const status = requireElement(main.querySelector<HTMLElement>("#lk-msg"));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let days = new Map<string, number>();
  let username = "";
  let columns: number[][] = [];
  let width = 0;
  let height = 0;
  let tileWidth = 0;
  let pixelRatio = 1;
  let animation = 0;

  function requireElement<T extends HTMLElement>(element: T | null): T {
    if (!element) throw new Error("A contribution preview element is missing.");
    return element;
  }

  function randomFrom(seed: number) {
    let state = seed;
    return () => {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    };
  }

  function demoLevel(value: number) {
    if (value < 0.22) return 0;
    if (value < 0.45) return 1;
    if (value < 0.7) return 2;
    return value < 0.88 ? 3 : 4;
  }

  function renderWidgetGraph() {
    const graph = requireElement(main.querySelector<HTMLElement>("#g-widget"));
    const random = randomFrom(33);
    const cells = document.createDocumentFragment();
    for (let column = 0; column < 24; column++) {
      for (let weekday = 0; weekday < 7; weekday++) {
        const cell = document.createElement("i");
        cell.className = "l" + demoLevel(random() * (weekday === 0 || weekday === 6 ? 0.65 : 1));
        cell.style.animationDelay = column * 18 + 200 + "ms";
        cells.append(cell);
      }
    }
    graph.append(cells);
  }

  function todayUtc() {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function layout() {
    if (!context) return false;
    width = graphContainer.clientWidth;
    if (!width) return false;

    const weeks = width < 520 ? 20 : 36;
    const today = todayUtc();
    const start = today - ((weeks - 1) * 7 + new Date(today).getUTCDay()) * dayMs;
    const random = randomFrom(91);
    columns = Array.from({ length: weeks }, (_, column) =>
      Array.from({ length: 7 }, (_, weekday) => {
        const time = start + (column * 7 + weekday) * dayMs;
        if (time > today) return -1;
        if (username) return days.get(dateKey(time)) ?? 0;
        const wave = 0.55 + 0.9 * Math.abs(Math.sin(column / 5 + 2));
        return demoLevel(random() * wave * (weekday === 0 || weekday === 6 ? 0.6 : 1));
      }),
    );

    tileWidth = (2 * width) / (weeks + 7);
    height = ((weeks + 7) * tileWidth) / 4 + 2 * tileWidth + 4;
    pixelRatio = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    canvas.style.height = height + "px";
    return true;
  }

  type Point = [number, number];

  function face(
    context: CanvasRenderingContext2D,
    color: string,
    [first, ...rest]: [Point, ...Point[]],
  ) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(...first);
    for (const [x, y] of rest) context.lineTo(x, y);
    context.closePath();
    context.fill();
  }

  function paint(progress: number) {
    if (!context) return;
    const styles = getComputedStyle(document.documentElement);
    const colors = Array.from({ length: 5 }, (_, level) =>
      styles.getPropertyValue("--c" + level).trim(),
    );
    const heights = [0.1, 0.45, 0.9, 1.4, 2];
    const halfWidth = tileWidth * 0.42;
    const halfHeight = halfWidth / 2;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    for (const [column, week] of columns.entries()) {
      for (const [row, level] of week.entries()) {
        if (level < 0) continue;
        const delay = (column - row + 6) / (columns.length + 5);
        const phase = Math.min(1, (progress - delay * 0.85) / 0.22);
        if (phase <= 0) continue;

        const x = (3.5 + (column - row) / 2) * tileWidth;
        const y = (2.25 + (column + row) / 4) * tileWidth + 2;
        const top = y - (heights[level] ?? 0) * tileWidth * (1 - (1 - phase) ** 3) - 1.5;
        const color = colors[level] ?? colors[0] ?? "transparent";
        face(context, `color-mix(in srgb, ${color} 74%, black)`, [
          [x - halfWidth, top],
          [x, top + halfHeight],
          [x, y + halfHeight],
          [x - halfWidth, y],
        ]);
        face(context, `color-mix(in srgb, ${color} 55%, black)`, [
          [x, top + halfHeight],
          [x + halfWidth, top],
          [x + halfWidth, y],
          [x, y + halfHeight],
        ]);
        face(context, color, [
          [x, top - halfHeight],
          [x + halfWidth, top],
          [x, top + halfHeight],
          [x - halfWidth, top],
        ]);
      }
    }

    if (progress < 1.2) {
      const x = (progress / 0.85) * width;
      context.strokeStyle = styles.getPropertyValue("--acc").trim();
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + height * 0.25, 0);
      context.lineTo(x - height * 0.25, height);
      context.stroke();
    }
  }

  function redraw() {
    if (layout()) paint(2);
  }

  function renderGraph() {
    cancelAnimationFrame(animation);
    animation = 0;
    if (!layout()) return;
    if (reducedMotion.matches) {
      paint(2);
      return;
    }

    const start = performance.now();
    function frame(now: number) {
      const progress = (now - start) / 1200;
      if (progress >= 1.25) {
        animation = 0;
        paint(2);
        return;
      }
      paint(progress);
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }

  function message(text: string, kind = "") {
    status.textContent = text;
    status.className = kind;
  }

  async function lookup() {
    if (submit.disabled) return;
    const name = githubUsername(input.value);
    if (!name) {
      message("Enter a valid GitHub username.", "err");
      return;
    }

    submit.disabled = true;
    message(`Reading @${name}…`);
    try {
      const response = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(name)}`,
        {
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
        },
      );
      if (response.status === 404) {
        message(`No GitHub user called @${name}.`, "err");
        return;
      }
      if (response.status === 429) {
        message(
          "The contribution service is rate-limiting requests. Try again in a moment.",
          "warn",
        );
        return;
      }
      if (!response.ok) throw new Error("Contribution lookup failed.");

      const today = todayUtc();
      const payload: unknown = await response.json();
      signal.throwIfAborted();
      const result = readContributions(payload, today);
      if (!result.days.size) {
        message(`No public contribution data found for @${name}.`, "warn");
        return;
      }

      days = result.days;
      username = name;
      const { current, longest } = contributionStreaks(days, today);
      const yearTotal = result.yearTotal;
      const totalLabel =
        yearTotal === undefined
          ? ""
          : `${yearTotal.toLocaleString()} contribution${yearTotal === 1 ? "" : "s"} this year · `;
      stats.textContent = `@${name} · ${totalLabel}${current}-day streak · longest ${longest} days`;
      canvas.setAttribute(
        "aria-label",
        `Public contribution graph for @${name}, ${current} day streak`,
      );
      renderGraph();
      message(`Rendered @${name} in the active theme.`, "ok");
    } catch {
      if (!signal.aborted) message("Live lookup is unavailable. Try again in a moment.", "warn");
    } finally {
      submit.disabled = false;
    }
  }

  renderWidgetGraph();
  initProductTour();

  if (context) {
    submit.disabled = false;
    form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        void lookup();
      },
      { signal },
    );
    document.addEventListener(
      "shikai-theme-change",
      () => {
        if (!animation && columns.length) paint(2);
      },
      { signal },
    );
    const resize = new ResizeObserver(() => {
      if (graphContainer.clientWidth === width) return;
      cancelAnimationFrame(animation);
      animation = 0;
      redraw();
    });
    resize.observe(graphContainer, { box: "border-box" });
    signal.addEventListener(
      "abort",
      () => {
        resize.disconnect();
        cancelAnimationFrame(animation);
      },
      { once: true },
    );
    renderGraph();
  } else {
    submit.disabled = true;
    message("Graph previews are unavailable in this browser.", "warn");
  }
}
