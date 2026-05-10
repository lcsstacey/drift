import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { useTheme } from "@/lib/themeStore";

// Three ghost cards with a subtle opacity yo-yo. Better signal than a
// "loading…" text because the user sees the shape of what's about to land.

function ShimmerBar({
  width,
  height,
  pulse,
  light,
}: {
  width: number | string;
  height: number;
  pulse: ReturnType<typeof useSharedValue<number>>;
  light: boolean;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(pulse.value, [0, 1], [0.35, 0.7]);
    return { opacity };
  });
  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius: 4,
          backgroundColor: light
            ? "rgba(120,113,108,0.18)"
            : "rgba(255,255,255,0.08)",
        },
        animatedStyle,
      ]}
    />
  );
}

function GhostCard({
  pulse,
  light,
  glassBg,
  glassBorder,
}: {
  pulse: ReturnType<typeof useSharedValue<number>>;
  light: boolean;
  glassBg: string;
  glassBorder: string;
}) {
  return (
    <View
      style={{
        backgroundColor: glassBg,
        borderColor: glassBorder,
        borderWidth: 1,
        borderRadius: 18,
        padding: 14,
      }}
    >
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Animated.View
          style={[
            {
              width: 80,
              height: 56,
              borderRadius: 8,
              backgroundColor: light
                ? "rgba(120,113,108,0.18)"
                : "rgba(255,255,255,0.08)",
            },
            useAnimatedStyle(() => ({
              opacity: interpolate(pulse.value, [0, 1], [0.35, 0.7]),
            })),
          ]}
        />
        <View style={{ flex: 1, gap: 8, justifyContent: "center" }}>
          <ShimmerBar width={"80%"} height={12} pulse={pulse} light={light} />
          <ShimmerBar width={"55%"} height={10} pulse={pulse} light={light} />
          <ShimmerBar width={"95%"} height={9} pulse={pulse} light={light} />
        </View>
      </View>
    </View>
  );
}

export function LoadingSkeleton() {
  const { tokens } = useTheme();
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, {
        duration: 900,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [pulse]);

  return (
    <View style={{ gap: 10 }}>
      {[0, 1, 2].map((i) => (
        <GhostCard
          key={i}
          pulse={pulse}
          light={tokens.isLight}
          glassBg={tokens.glassBg}
          glassBorder={tokens.glassBorder}
        />
      ))}
    </View>
  );
}
