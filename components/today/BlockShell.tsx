import { ReactNode, useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
  cancelAnimation,
} from "react-native-reanimated";
import { LucideIcon } from "lucide-react-native";
import { useTheme } from "@/lib/themeStore";
import { Mode } from "@/lib/theme";

type Props = {
  emphasized: boolean;
  icon: LucideIcon;
  label: string;
  headerColor: string;
  children: ReactNode;
};

type RingPalette = {
  shadowColor: string;
  borderRgba: (a: number) => string;
};

// Audit fix #2: emphasis is additive, never subtractive. The non-emphasized
// blocks stay at full opacity and full interactivity. Only the emphasized
// block gets the breathing ring. The original prototype dimmed inactive
// blocks via `opacity-75 hover:opacity-100`, which broke on touch (no hover)
// and felt wrong while typing.
//
// The breathing animation maps the prototype's @keyframes ring-breathe-*
// to Reanimated: a 5-second yo-yo on a shared value, mapped to shadow
// opacity, shadow radius, and border alpha. Per-mode palette so the
// emphasis colour matches the visual palette of the page.
function paletteFor(mode: Mode): RingPalette {
  if (mode === "light") {
    return {
      shadowColor: "#8b5cf6",
      borderRgba: (a) => `rgba(139,92,246,${a})`,
    };
  }
  if (mode === "twilight") {
    return {
      shadowColor: "#a78bfa",
      borderRgba: (a) => `rgba(167,139,250,${a})`,
    };
  }
  return {
    shadowColor: "#fbbf24",
    borderRgba: (a) => `rgba(251,191,36,${a})`,
  };
}

export function BlockShell({
  emphasized,
  icon: Icon,
  label,
  headerColor,
  children,
}: Props) {
  const { tokens, mode } = useTheme();
  const palette = paletteFor(mode);

  // 0 → 1 → 0 yo-yo over 5 seconds. The shared value lives across mounts so
  // emphasis transitions are smooth; we just toggle whether the animated
  // style is read.
  const breathe = useSharedValue(0);

  useEffect(() => {
    if (emphasized) {
      breathe.value = withRepeat(
        withTiming(1, {
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      );
    } else {
      cancelAnimation(breathe);
      breathe.value = withTiming(0, { duration: 400 });
    }
    return () => {
      cancelAnimation(breathe);
    };
  }, [emphasized, breathe]);

  const animatedStyle = useAnimatedStyle(() => {
    const shadowOpacity = interpolate(breathe.value, [0, 1], [0.25, 0.55]);
    const shadowRadius = interpolate(breathe.value, [0, 1], [18, 32]);
    const borderAlpha = interpolate(breathe.value, [0, 1], [0.3, 0.6]);
    return {
      shadowOpacity,
      shadowRadius,
      borderColor: emphasized
        ? palette.borderRgba(borderAlpha)
        : tokens.glassBorder,
    };
  });

  return (
    <Animated.View
      style={[
        {
          backgroundColor: tokens.glassBg,
          borderWidth: 1,
          borderRadius: 24,
          padding: 20,
          shadowColor: emphasized ? palette.shadowColor : "transparent",
          shadowOffset: { width: 0, height: 0 },
          // Android can't animate shadow; elevation gives a faint static
          // depth on the emphasised block instead.
          elevation: emphasized ? 8 : 0,
        },
        animatedStyle,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 16,
        }}
      >
        <Icon size={14} color={headerColor} />
        <Text
          style={{
            color: headerColor,
            fontSize: 10,
            fontFamily: "Menlo",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {label}
        </Text>
      </View>
      {children}
    </Animated.View>
  );
}
