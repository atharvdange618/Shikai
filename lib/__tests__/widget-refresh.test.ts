import { isValidElement } from "react";
import type { RequestWidgetUpdateProps, WidgetTaskHandlerProps } from "react-native-android-widget";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { requestWidgetUpdate, getWidgetInfo, getStoredToken } = vi.hoisted(() => ({
  requestWidgetUpdate: vi.fn<(props: RequestWidgetUpdateProps) => Promise<void>>(),
  getWidgetInfo: vi.fn<() => Promise<WidgetTaskHandlerProps["widgetInfo"][]>>(),
  getStoredToken: vi.fn<() => Promise<string | null>>(),
}));
vi.mock("react-native-android-widget", () => ({ requestWidgetUpdate, getWidgetInfo }));
vi.mock("@/widgets/ContributionWidget", () => ({ ContributionWidget: () => null }));
vi.mock("@/lib/secure-storage", () => ({ getStoredToken }));
vi.mock("@/lib/sentry", () => ({ reportApiError: vi.fn() }));
vi.mock("@/lib/mmkv", () => ({ mmkv: { getString: () => "dark" }, THEME_KEY: "theme" }));

import { refreshContributionWidget } from "@/lib/widget-refresh";
import { widgetTaskHandler } from "@/widgets/widget-task-handler";

const widgetInfo: WidgetTaskHandlerProps["widgetInfo"] = {
  widgetName: "ContributionGraph",
  widgetId: 1,
  width: 300,
  height: 150,
  screenInfo: { screenWidthDp: 400, screenHeightDp: 800, density: 2, densityDpi: 320 },
};

function respond(body: string, status = 200) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status })));
}

describe("contribution widget refresh", () => {
  beforeEach(() => {
    requestWidgetUpdate.mockReset().mockResolvedValue();
    getWidgetInfo.mockResolvedValue([widgetInfo]);
    getStoredToken.mockResolvedValue("gho_test");
  });

  it("does not fetch contributions when no home screen widget is installed", async () => {
    getWidgetInfo.mockResolvedValue([]);
    respond("");
    await refreshContributionWidget();
    expect(fetch).not.toHaveBeenCalled();
    expect(requestWidgetUpdate).not.toHaveBeenCalled();
  });

  it("clears account data from the widget when there is no stored session", async () => {
    getStoredToken.mockResolvedValue(null);
    respond("");
    await refreshContributionWidget();
    expect(fetch).not.toHaveBeenCalled();
    const widget = requestWidgetUpdate.mock.calls[0]?.[0].renderWidget(widgetInfo);
    expect(isValidElement(widget) && widget.props).toMatchObject({
      totalContributions: 0,
      weeks: [],
      currentStreak: 0,
      longestStreak: 0,
    });
  });

  it("lets the refresh caller catch a timeout before the renderer runs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")),
    );
    await expect(refreshContributionWidget()).rejects.toMatchObject({ name: "TimeoutError" });
    expect(requestWidgetUpdate).not.toHaveBeenCalled();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(["", '{"data":'])(
    "keeps the existing widget when JSON is incomplete: %j",
    async (body) => {
      respond(body);
      await expect(refreshContributionWidget()).rejects.toBeInstanceOf(SyntaxError);
      expect(requestWidgetUpdate).not.toHaveBeenCalled();
    },
  );

  it("keeps the existing widget when GitHub returns no calendar", async () => {
    respond('{"data":{"viewer":null}}');
    await refreshContributionWidget("dark");
    expect(requestWidgetUpdate).not.toHaveBeenCalled();
  });

  it("keeps the existing widget on an HTTP failure", async () => {
    respond("", 502);
    await refreshContributionWidget("dark");
    expect(requestWidgetUpdate).not.toHaveBeenCalled();
  });

  it("finishes fetching before passing a synchronous renderer to the widget library", async () => {
    respond(
      JSON.stringify({
        data: {
          viewer: {
            contributionsCollection: {
              contributionCalendar: { totalContributions: 12, weeks: [] },
            },
          },
        },
      }),
    );
    await refreshContributionWidget("dark");
    const options = requestWidgetUpdate.mock.calls[0][0];
    const widget = options.renderWidget(widgetInfo);
    expect(widget).not.toBeInstanceOf(Promise);
    expect(isValidElement(widget) && widget.props).toMatchObject({
      totalContributions: 12,
      widgetWidth: 300,
      widgetHeight: 150,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("handles incomplete JSON in a background update without replacing the widget", async () => {
    respond("");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const renderWidget = vi.fn();
    await expect(
      widgetTaskHandler({ widgetInfo, widgetAction: "WIDGET_UPDATE", renderWidget }),
    ).resolves.toBeUndefined();
    expect(renderWidget).not.toHaveBeenCalled();
  });

  it("does not replace a background widget with zeros when the calendar is missing", async () => {
    respond('{"data":{"viewer":null}}');
    const renderWidget = vi.fn();
    await widgetTaskHandler({ widgetInfo, widgetAction: "WIDGET_UPDATE", renderWidget });
    expect(renderWidget).not.toHaveBeenCalled();
  });

  it.each(["WIDGET_ADDED", "WIDGET_UPDATE", "WIDGET_RESIZED"] as const)(
    "uses the launcher's current dimensions for %s",
    async (widgetAction) => {
      respond(
        JSON.stringify({
          data: {
            viewer: {
              contributionsCollection: {
                contributionCalendar: { totalContributions: 12, weeks: [] },
              },
            },
          },
        }),
      );
      const renderWidget = vi.fn<WidgetTaskHandlerProps["renderWidget"]>();
      await widgetTaskHandler({
        widgetInfo: { ...widgetInfo, width: 380, height: 200 },
        widgetAction,
        renderWidget,
      });
      const widget = renderWidget.mock.calls[0]?.[0];
      expect(isValidElement(widget) && widget.props).toMatchObject({
        totalContributions: 12,
        widgetWidth: 380,
        widgetHeight: 200,
      });
    },
  );
});
