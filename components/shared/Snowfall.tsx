import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { isFestiveWindow, snowColorForTheme } from "@/lib/festive";
import { mmkv, SNOWFALL_KEY } from "@/lib/mmkv";

const FLAKE_COUNT = 48;
const TRAVEL_EXTRA = 120;

interface FlakeSpec {
  left: number;
  size: number;
  duration: number;
  offset: number;
  driftPhase: number;
  baseOpacity: number;
}

function hash01(seed: number): number {
  const x = Math.sin(seed) * 43758.5453;
  return x - Math.floor(x);
}

function buildFlakes(width: number): FlakeSpec[] {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
    left: hash01(i + 1) * width,
    size: 3 + hash01(i + 11) * 3.5,
    duration: 6000 + hash01(i + 21) * 4000,
    offset: hash01(i + 31),
    driftPhase: hash01(i + 41) * Math.PI * 2,
    baseOpacity: 0.45 + hash01(i + 51) * 0.4,
  }));
}

function Flake({ spec, height, color }: { spec: FlakeSpec; height: number; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withRepeat(withTiming(1, { duration: spec.duration, easing: Easing.linear }), -1, false),
    );
    return () => cancelAnimation(progress);
  }, [progress, spec.duration]);

  const animatedStyle = useAnimatedStyle(() => {
    const travel = height + TRAVEL_EXTRA;
    const y = -TRAVEL_EXTRA / 2 + ((progress.value * travel + spec.offset * travel) % travel);
    const x = Math.sin(progress.value * Math.PI * 4 + spec.driftPhase) * 14;
    const edgeFade = Math.min(1, Math.max(0, Math.min(y, height - y) / 48));
    return {
      position: "absolute" as const,
      top: 0,
      left: spec.left,
      width: spec.size,
      height: spec.size,
      borderRadius: spec.size / 2,
      backgroundColor: color,
      transform: [{ translateX: x }, { translateY: y }],
      opacity: spec.baseOpacity * edgeFade,
    };
  });

  return <Animated.View style={animatedStyle} />;
}

interface BumpSpec {
  left: number;
  diameter: number;
  bottom: number;
  opacity: number;
}

function buildBumps(width: number): BumpSpec[] {
  const count = Math.ceil(width / 18) + 2;
  return Array.from({ length: count }, (_, i) => {
    const diameter = 14 + hash01(i + 101) * 10;
    return {
      left: i * 18 - 8 + hash01(i + 111) * 6,
      diameter,
      bottom: -diameter * 0.45 + hash01(i + 121) * 3,
      opacity: 0.8 + hash01(i + 131) * 0.2,
    };
  });
}

/** Snow piled along the bottom edge of the screen, on top of the tab bar border. Collects over twelve seconds, holds, then clears and starts over. */
function SnowPile({ width, color }: { width: number; color: string }) {
  const grow = useSharedValue(0);

  useEffect(() => {
    grow.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 12000, easing: Easing.out(Easing.cubic) }),
          withTiming(1, { duration: 2500 }),
          withTiming(0, { duration: 700, easing: Easing.in(Easing.cubic) }),
        ),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(grow);
  }, [grow]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: grow.value }],
  }));

  const bumps = useMemo(() => buildBumps(width), [width]);

  return (
    <Animated.View style={[styles.pile, animatedStyle]}>
      {bumps.map((bump, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: bump.left,
            bottom: bump.bottom,
            width: bump.diameter,
            height: bump.diameter,
            borderRadius: bump.diameter / 2,
            backgroundColor: color,
            opacity: bump.opacity,
          }}
        />
      ))}
    </Animated.View>
  );
}

/** Festive snowfall overlay for Overview. Shows only inside the festive window, when the saved preference allows it and the device has not asked for reduced motion. */
export function Snowfall(): React.ReactNode {
  const { colors, isDark } = useTheme();
  const snowColor = snowColorForTheme(isDark, colors);
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [enabled, setEnabled] = useState(() => mmkv.getBoolean(SNOWFALL_KEY) ?? true);

  useFocusEffect(
    useCallback(() => {
      setEnabled(mmkv.getBoolean(SNOWFALL_KEY) ?? true);
    }, []),
  );

  const flakes = useMemo(() => buildFlakes(width), [width]);

  if (reducedMotion || !enabled || !isFestiveWindow()) return null;

  return (
    <View pointerEvents="none" style={styles.layer}>
      {flakes.map((spec, i) => (
        <Flake key={i} spec={spec} height={height} color={snowColor} />
      ))}
      <SnowPile width={width} color={snowColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
  },
  pile: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 18,
    transformOrigin: "50% 100%",
  },
});
