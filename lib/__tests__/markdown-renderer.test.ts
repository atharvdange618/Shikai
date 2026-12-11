import { createElement, isValidElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => {
  const slots: unknown[] = [];
  let cursor = 0;
  return {
    post: vi.fn<() => Promise<{ data: string }>>(),
    slots,
    resetCursor: () => {
      cursor = 0;
    },
    clearSlots: () => {
      slots.length = 0;
      cursor = 0;
    },
    nextSlot: () => cursor++,
  };
});

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useCallback: <T>(callback: T) => callback,
  useEffect: (effect: () => void) => effect(),
  useMemo: <T>(compute: () => T) => compute(),
  useState: (initial: unknown) => {
    const i = m.nextSlot();
    if (typeof initial === "function") {
      if (!(i in m.slots)) m.slots[i] = { setValue: vi.fn() };
      return [m.slots[i], vi.fn()];
    }
    if (!(i in m.slots)) m.slots[i] = initial;
    return [
      m.slots[i],
      (value: unknown) => {
        m.slots[i] =
          typeof value === "function" ? (value as (prev: unknown) => unknown)(m.slots[i]) : value;
      },
    ];
  },
}));
vi.mock("@/constants/theme", () => ({ useTheme: () => ({ isDark: false }) }));
vi.mock("@/lib/axios", () => ({ githubAxios: { post: m.post } }));
vi.mock("expo-clipboard", () => ({}));
vi.mock("expo-router", () => ({ useRouter: () => ({}) }));
vi.mock("react-native", () => ({
  Animated: { View: "AnimatedView" },
  Linking: {},
  PixelRatio: { getFontScale: () => 1 },
  StyleSheet: { create: <T>(styles: T) => styles },
}));
vi.mock("react-native-webview", () => ({ WebView: "WebView" }));

import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

function renderedHtml(markdown: string): string | undefined {
  m.resetCursor();
  const result: unknown = MarkdownRenderer({ markdown });
  if (!isValidElement<{ children: unknown }>(result)) return;
  const child = result.props.children;
  if (!isValidElement<{ source?: { html: string } }>(child)) return;
  return child.props.source?.html;
}

describe("MarkdownRenderer", () => {
  beforeEach(() => {
    vi.stubGlobal("React", { createElement });
    m.clearSlots();
    m.post.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows a local diagram while GitHub is pending and uses GitHub HTML on success", async () => {
    const request = Promise.withResolvers<{ data: string }>();
    m.post.mockReturnValue(request.promise);
    const markdown = "# Local heading\n\n```mermaid\nflowchart LR\n  A --> B\n```";

    expect(renderedHtml(markdown) ?? "").toContain("pele-flowchart");
    expect(m.post).toHaveBeenCalledOnce();

    request.resolve({ data: "<h1>GitHub heading</h1>" });
    await request.promise;

    expect(renderedHtml(markdown)).toContain("<h1>GitHub heading</h1>");
    expect(renderedHtml("# Another document")).toMatch(/<h1[^>]*>Another document<\/h1>/);

    const pending = Promise.withResolvers<{ data: string }>();
    m.post.mockReturnValue(pending.promise);
    m.clearSlots();
    expect(renderedHtml(markdown)).toContain("<h1>GitHub heading</h1>");
    pending.resolve({ data: "<h1>Later heading</h1>" });
    await pending.promise;
  });
});
