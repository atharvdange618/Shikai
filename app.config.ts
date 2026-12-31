import type { ConfigContext, ExpoConfig } from "expo/config";

import type { WithAndroidWidgetsParams } from "react-native-android-widget";

const widgetConfig: WithAndroidWidgetsParams = {
  fonts: ["./assets/fonts/Inter.ttf"],
  widgets: [
    {
      name: "ContributionGraph",
      label: "GitHub Streak",
      minWidth: "250dp",
      minHeight: "110dp",
      targetCellWidth: 4,
      targetCellHeight: 2,
      resizeMode: "horizontal|vertical",
      description: "Your GitHub contribution streak and activity graph",
      previewImage: "./assets/widget-preview/contribution.png",
      updatePeriodMillis: 30 * 60 * 1000,
    },
  ],
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Shikai",
  slug: "shikai",
  version: "1.10.3",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "shikai",
  userInterfaceStyle: "automatic",
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.atharvdange618.Shikai",
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#FAF9F6",
      foregroundImage: "./assets/images/splash-icon.png",
    },
    predictiveBackGestureEnabled: true,
    package: "com.atharvdange618.Shikai",
    versionCode: 16,
    blockedPermissions: ["android.permission.SYSTEM_ALERT_WINDOW"],
    intentFilters: [
      {
        action: "VIEW",
        category: ["BROWSABLE", "DEFAULT"],
        data: [
          { scheme: "https", host: "github.com" },
          { scheme: "https", host: "www.github.com" },
        ],
      },
    ],
  },
  web: {
    output: "static",
    favicon: "./assets/images/icon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-share-intent",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#FAF9F6",
        dark: {
          image: "./assets/images/splash-icon-dark.png",
          backgroundColor: "#0D1117",
        },
      },
    ],
    "expo-web-browser",
    "expo-updates",
    [
      "expo-notifications",
      {
        icon: "./assets/images/notification-icon.png",
        color: "#3B82F6",
      },
    ],
    "./plugins/withAndroidPackaging",
    "./plugins/withGradleProperties",
    "./plugins/withLaunchIntent",
    "./plugins/withReleaseSigning",
    ["react-native-android-widget", widgetConfig],
    [
      "@sentry/react-native/expo",
      {
        url: "https://de.sentry.io/",
        organization: "merc-with-a-mouth",
        project: "shikai",
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: "391eb75d-56e7-4c27-8e1b-5d20e3d75ba9",
    },
  },
  owner: "atharvdange618",
  runtimeVersion: {
    policy: "appVersion",
  },
  updates: {
    url: "https://u.expo.dev/391eb75d-56e7-4c27-8e1b-5d20e3d75ba9",
  },
});
