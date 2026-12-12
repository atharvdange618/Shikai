import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Constants from "expo-constants";
import * as SplashScreen from "expo-splash-screen";
import Animated, {
  cancelAnimation,
  createAnimatedComponent,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Defs, Line, LinearGradient, Stop } from "react-native-svg";

import { FontFamily, FontSize, Spacing } from "@/constants/theme";
import { useTheme } from "@/contexts/ThemeContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const AnimatedCircle = createAnimatedComponent(Circle);

const HANKO_RED = "#D1391C";
const HANKO_TEXT = "#FFF6EC";
const SERIF = "serif";
const APP_VERSION_TEXT = `v${Constants.expoConfig?.version ?? "1.0.0"}`;

interface AnimatedSplashScreenProps {
  onComplete?: () => void;
  isReady: boolean;
  statusText?: string;
}

const WORDMARK = "SHIKAI".split("");
const KATAKANA = "シカイ".split("");
const KANJI = "視界".split("");

function SplashLetter({
  letter,
  delay,
  reducedMotion,
  color,
}: {
  letter: string;
  delay: number;
  reducedMotion: boolean;
  color: string;
}) {
  const progress = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      progress.set(1);
      return;
    }
    progress.set(
      withDelay(delay, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) })),
    );
  }, [delay, progress, reducedMotion]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 3 }],
  }));

  return <Animated.Text style={[styles.wordmarkLetter, { color }, style]}>{letter}</Animated.Text>;
}

export function AnimatedSplashScreen({
  onComplete,
  isReady,
  statusText,
}: AnimatedSplashScreenProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const ink = theme.colors.textPrimary;
  const reticleColor = theme.isDark ? theme.colors.background : "#FFFFFF";

  const containerOpacity = useSharedValue(1);
  const discProgress = useSharedValue(reducedMotion ? 1 : 0);
  const ringOffset = useSharedValue(reducedMotion ? 0 : 186);
  const ringOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const kanjiProgress = useSharedValue(reducedMotion ? 1 : 0);
  const hankoProgress = useSharedValue(reducedMotion ? 1 : 0);
  const breathe = useSharedValue(1);
  const statusOpacity = useSharedValue(0);
  const taglineProgress = useSharedValue(reducedMotion ? 1 : 0);
  const siteProgress = useSharedValue(reducedMotion ? 1 : 0);
  const versionProgress = useSharedValue(reducedMotion ? 1 : 0);
  const [stamped, setStamped] = useState(false);
  const [textSettled, setTextSettled] = useState(false);

  const nativeSplashHidden = useRef(false);
  const hideNativeSplash = useCallback(() => {
    if (nativeSplashHidden.current) return;
    nativeSplashHidden.current = true;
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      discProgress.set(1);
      ringOffset.set(0);
      ringOpacity.set(1);
      kanjiProgress.set(1);
      hankoProgress.set(1);
      taglineProgress.set(1);
      siteProgress.set(1);
      versionProgress.set(1);
      return;
    }
    discProgress.set(
      withDelay(100, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })),
    );
    ringOffset.set(
      withDelay(250, withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.cubic) })),
    );
    ringOpacity.set(
      withDelay(250, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) })),
    );
    kanjiProgress.set(
      withDelay(900, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })),
    );
    taglineProgress.set(
      withDelay(1800, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) })),
    );
    siteProgress.set(
      withDelay(2050, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })),
    );
    versionProgress.set(
      withDelay(1400, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })),
    );
    const stampTimer = setTimeout(() => {
      hankoProgress.set(
        withSequence(
          withTiming(0.55, { duration: 180, easing: Easing.in(Easing.cubic) }),
          withTiming(1, { duration: 160, easing: Easing.out(Easing.cubic) }),
        ),
      );
      setStamped(true);
    }, 1600);
    const textTimer = setTimeout(() => setTextSettled(true), 2050);
    return () => {
      clearTimeout(stampTimer);
      clearTimeout(textTimer);
    };
  }, [
    discProgress,
    hankoProgress,
    kanjiProgress,
    reducedMotion,
    ringOffset,
    ringOpacity,
    siteProgress,
    taglineProgress,
    versionProgress,
  ]);

  useEffect(() => {
    if (reducedMotion || isReady) {
      cancelAnimation(breathe);
      breathe.set(1);
      return;
    }
    const timer = setTimeout(() => {
      breathe.set(
        withRepeat(
          withSequence(
            withTiming(1.012, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          false,
        ),
      );
    }, 1800);
    return () => clearTimeout(timer);
  }, [breathe, isReady, reducedMotion]);

  useEffect(() => {
    if (!statusText) return;
    statusOpacity.set(0);
    statusOpacity.set(withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
  }, [statusOpacity, statusText]);

  useEffect(() => {
    if (!isReady || ((!stamped || !textSettled) && !reducedMotion)) return;
    const timer = setTimeout(() => {
      containerOpacity.set(
        withTiming(
          0,
          { duration: reducedMotion ? 200 : 500, easing: Easing.in(Easing.cubic) },
          () => {
            if (onComplete) {
              scheduleOnRN(onComplete);
            }
          },
        ),
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [containerOpacity, isReady, onComplete, reducedMotion, stamped, textSettled]);

  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: ringOffset.value }));

  const containerStyle = useAnimatedStyle(() => ({ opacity: containerOpacity.value }));
  const discStyle = useAnimatedStyle(() => ({
    opacity: discProgress.value,
    transform: [{ scale: 0.97 + discProgress.value * 0.03 }],
  }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: ringOpacity.value }));
  const kanjiStyle = useAnimatedStyle(() => ({
    opacity: kanjiProgress.value * 0.9,
    transform: [{ translateX: (1 - kanjiProgress.value) * 6 }],
  }));
  const hankoStyle = useAnimatedStyle(() => ({
    opacity: hankoProgress.value,
    transform: [
      { rotate: `${-3 + (1 - hankoProgress.value) * 7}deg` },
      { scale: 1.7 - hankoProgress.value * 0.7 },
    ],
  }));
  const breatheStyle = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));
  const statusStyle = useAnimatedStyle(() => ({ opacity: statusOpacity.value }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineProgress.value,
    transform: [{ translateY: (1 - taglineProgress.value) * 4 }],
  }));
  const siteStyle = useAnimatedStyle(() => ({
    opacity: siteProgress.value * 0.85,
    transform: [{ translateY: (1 - siteProgress.value) * 4 }],
  }));
  const versionStyle = useAnimatedStyle(() => ({
    opacity: versionProgress.value,
    transform: [{ translateY: (1 - versionProgress.value) * 4 }],
  }));

  return (
    <Animated.View
      onLayout={hideNativeSplash}
      style={[styles.container, { backgroundColor: theme.colors.background }, containerStyle]}
    >
      <View style={styles.lockup}>
        <Animated.View style={[styles.ensoWrap, breatheStyle]}>
          <Animated.View style={[styles.svgLayer, discStyle]}>
            <Svg width={264} height={264} viewBox="0 0 264 264">
              <Defs>
                <LinearGradient id="splashDiscGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#58A6FF" />
                  <Stop offset="100%" stopColor="#3B82F6" />
                </LinearGradient>
              </Defs>
              <Circle cx="132" cy="132" r="64" fill="url(#splashDiscGrad)" />
              <Circle
                cx="132"
                cy="132"
                r="21"
                fill="none"
                stroke={reticleColor}
                strokeWidth="4.5"
              />
              <Line
                x1="132"
                y1="97"
                x2="132"
                y2="108"
                stroke={reticleColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <Line
                x1="132"
                y1="156"
                x2="132"
                y2="167"
                stroke={reticleColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <Line
                x1="97"
                y1="132"
                x2="108"
                y2="132"
                stroke={reticleColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <Line
                x1="156"
                y1="132"
                x2="167"
                y2="132"
                stroke={reticleColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <Circle cx="132" cy="132" r="5.5" fill={reticleColor} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.svgLayer, ringStyle]}>
            <Svg width={264} height={264} viewBox="0 0 264 264">
              <AnimatedCircle
                cx="132"
                cy="132"
                r="118"
                fill="none"
                stroke={ink}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray="132 54"
                animatedProps={ringProps}
                opacity={0.92}
              />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.hanko, hankoStyle]}>
            {KANJI.map((char) => (
              <Text key={char} style={styles.hankoChar}>
                {char}
              </Text>
            ))}
          </Animated.View>
        </Animated.View>
        <View style={styles.wordmark}>
          {WORDMARK.map((letter, index) => (
            <SplashLetter
              key={`${letter}-${index}`}
              letter={letter}
              delay={1100 + index * 70}
              reducedMotion={reducedMotion}
              color={ink}
            />
          ))}
        </View>
        <Animated.Text style={[styles.tagline, { color: theme.colors.textMuted }, taglineStyle]}>
          {"FIRST RELEASE"}
        </Animated.Text>
        <Animated.Text style={[styles.siteLine, { color: theme.colors.textMuted }, siteStyle]}>
          Their app is for work.{"\n"}
          <Text style={[styles.siteEm, { color: ink }]}>Shikai</Text> is for you.
        </Animated.Text>
      </View>

      <Animated.View style={[styles.kanjiColumn, kanjiStyle]}>
        <View style={styles.katakanaColumn}>
          {KATAKANA.map((char) => (
            <Text key={char} style={[styles.katakanaChar, { color: ink }]}>
              {char}
            </Text>
          ))}
        </View>
        <View>
          {KANJI.map((char) => (
            <Text key={char} style={[styles.kanjiChar, { color: ink }]}>
              {char}
            </Text>
          ))}
        </View>
      </Animated.View>

      {statusText ? (
        <Animated.Text style={[styles.statusLine, { color: theme.colors.textMuted }, statusStyle]}>
          {statusText}
        </Animated.Text>
      ) : null}

      <Animated.Text
        style={[styles.versionText, { color: theme.colors.textSecondary }, versionStyle]}
      >
        {APP_VERSION_TEXT}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  lockup: {
    marginLeft: 36,
    alignSelf: "flex-start",
  },
  ensoWrap: {
    width: 264,
    height: 264,
  },
  svgLayer: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  wordmark: {
    flexDirection: "row",
    marginTop: 26,
    marginLeft: 4,
  },
  wordmarkLetter: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.body,
    letterSpacing: 6,
    opacity: 0.85,
  },
  tagline: {
    marginTop: 12,
    marginLeft: 4,
    fontFamily: FontFamily.medium,
    fontSize: 10,
    letterSpacing: 3.2,
  },
  siteLine: {
    marginTop: 16,
    marginLeft: 4,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 17,
  },
  siteEm: {
    fontStyle: "italic",
  },
  versionText: {
    position: "absolute",
    right: 48,
    bottom: 34,
    fontFamily: FontFamily.mono,
    fontSize: 12,
  },
  hanko: {
    position: "absolute",
    right: -8,
    bottom: 6,
    width: 46,
    height: 46,
    backgroundColor: HANKO_RED,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  hankoChar: {
    fontFamily: SERIF,
    fontWeight: "700",
    fontSize: 19,
    lineHeight: 22,
    color: HANKO_TEXT,
  },
  kanjiColumn: {
    position: "absolute",
    right: 26,
    top: "50%",
    marginTop: -90,
    flexDirection: "row",
    gap: Spacing.sm,
  },
  kanjiChar: {
    fontFamily: SERIF,
    fontWeight: "500",
    fontSize: 34,
    lineHeight: 51,
  },
  katakanaColumn: {
    marginTop: 118,
  },
  katakanaChar: {
    fontFamily: SERIF,
    fontSize: 12,
    lineHeight: 20,
    opacity: 0.55,
  },
  statusLine: {
    position: "absolute",
    left: 48,
    bottom: 34,
    fontFamily: FontFamily.mono,
    fontSize: 10,
    letterSpacing: 0.6,
  },
});
