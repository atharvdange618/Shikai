const handles = [
  "sameerbhagtani",
  "codeXninjaDev",
  "Mohitvermacode7",
  "sharmadipalidev",
  "karanM5599",
  "saumyaetc",
  "rick_jsx",
  "ShyamHz",
  "Pallab_dev",
  "rachit26227444",
  "thatsmanmeet",
  "dnano_more",
  "Gaurang_Pods",
  "MehulArora121",
  "priyanshup7363",
  "_beast0",
];

let icons: Promise<void> | undefined;

function loadIcons() {
  icons ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js";
    script.onload = script.onerror = () => resolve();
    document.head.append(script);
  });
  return icons;
}

export function mountStory(main: HTMLElement, signal: AbortSignal) {
  const graph = main.querySelector("#g-story");
  if (graph) {
    let seed = 61;
    const cells = document.createDocumentFragment();
    for (let week = 0; week < 52; week++) {
      for (let day = 0; day < 7; day++) {
        seed = (seed * 16807) % 2147483647;
        const volume = (seed / 2147483647) * (0.45 + (week / 52) * 0.75);
        const value = volume * (day === 0 || day === 6 ? 0.65 : 1);
        const level = [0.3, 0.55, 0.78, 0.92].filter((threshold) => value >= threshold).length;
        const cell = document.createElement("i");
        cell.className = "l" + level;
        cell.style.animationDelay = week * 18 + 200 + "ms";
        cells.append(cell);
      }
    }
    graph.append(cells);
  }

  const crew = main.querySelector("#crew");
  if (crew) {
    for (const handle of handles) {
      const link = document.createElement("a");
      link.className = "tester";
      link.href = "https://x.com/" + handle;
      link.target = "_blank";
      link.rel = "noopener";
      const photo = document.createElement("img");
      photo.className = "av";
      photo.alt = "";
      photo.loading = "lazy";
      photo.width = photo.height = 52;
      photo.addEventListener(
        "error",
        () => {
          const fallback = document.createElement("span");
          fallback.className = "av";
          fallback.setAttribute("aria-hidden", "true");
          fallback.textContent = handle.replace(/^_+/, "").charAt(0).toUpperCase();
          photo.replaceWith(fallback);
        },
        { once: true, signal },
      );
      photo.src = "/testers/" + handle.toLowerCase() + ".jpg";
      const label = document.createElement("span");
      label.textContent = "@" + handle;
      link.append(photo, label);
      crew.append(link);
    }
  }

  void loadIcons().then(() => {
    if (signal.aborted) return;
    const page = window as Window & { lucide?: { createIcons: () => void } };
    page.lucide?.createIcons();
  });
}
