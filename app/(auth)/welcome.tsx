import { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BookOpen, Compass, Star } from "lucide-react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { LIGHT_BG } from "@/lib/theme";
import { hash } from "@/lib/hash";

// First-launch onboarding. Three horizontally-paged cards introduce the
// app voice + the two-page model (drift / today). The last card carries
// the Begin CTA which forwards to sign-in. Skip in the top-right jumps
// straight to sign-in for users who've seen it before but signed out.
//
// Cards stay on the welcome.tsx route — pre-auth users always pass
// through here. Once they're signed in, the auth gate skips this entirely.

type Card = {
  key: string;
  eyebrow: string;
  title: string;
  body: string;
  Icon: typeof Compass;
};

const CARDS: Card[] = [
  {
    key: "drift",
    eyebrow: "for the things you find at 1am",
    title: "drift",
    body: "The link, the thought, the fragment that caught your eye but had nowhere to go. This is its quiet shelf.",
    Icon: Star,
  },
  {
    key: "library",
    eyebrow: "a quiet library",
    title: "save what catches you",
    body: "Paste a link, write a line, speak a thought. Drift summarises, files it under a category, and surfaces it back when the moment fits.",
    Icon: Compass,
  },
  {
    key: "today",
    eyebrow: "a daily compass",
    title: "the only three\nrituals that matter",
    body: "A morning intention. One thing from your library that threads to it. An evening reflection. That's the day.",
    Icon: BookOpen,
  },
];

const { width: SCREEN_W } = Dimensions.get("window");

function generativeBg(seed: string): { a: string; b: string; accent: string } {
  const h = hash(seed);
  const hue1 = h % 360;
  const hue2 = (hue1 + 60 + (h % 60)) % 360;
  return {
    a: `hsl(${hue1}, 70%, 78%)`,
    b: `hsl(${hue2}, 65%, 86%)`,
    accent: `hsl(${hue1}, 80%, 45%)`,
  };
}

function CardVisual({ seed }: { seed: string }) {
  const { a, b, accent } = generativeBg(seed);
  const drift = useSharedValue(0);

  // Slow ambient motion — radial blob that drifts across the visual.
  // Avoids feeling like a static splash screen.
  drift.value = withRepeat(
    withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.ease) }),
    -1,
    true
  );

  const blob1 = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(drift.value, [0, 1], [-30, 30]) },
      { translateY: interpolate(drift.value, [0, 1], [10, -20]) },
    ],
    opacity: interpolate(drift.value, [0, 1], [0.55, 0.85]),
  }));
  const blob2 = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(drift.value, [0, 1], [25, -25]) },
      { translateY: interpolate(drift.value, [0, 1], [-10, 20]) },
    ],
    opacity: interpolate(drift.value, [0, 1], [0.4, 0.7]),
  }));

  return (
    <View
      style={{
        width: 220,
        height: 220,
        borderRadius: 110,
        overflow: "hidden",
        backgroundColor: a,
        alignSelf: "center",
        marginBottom: 36,
      }}
    >
      <Animated.View
        style={[
          {
            position: "absolute",
            left: -30,
            top: -30,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: b,
          },
          blob1,
        ]}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            right: -40,
            bottom: -10,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: accent,
            opacity: 0.4,
          },
          blob2,
        ]}
      />
    </View>
  );
}

function OnboardingCard({ card }: { card: Card }) {
  const Icon = card.Icon;
  return (
    <View
      style={{
        width: SCREEN_W,
        paddingHorizontal: 32,
        paddingVertical: 8,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CardVisual seed={card.key} />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <Icon size={14} color="#a8a29e" />
        <Text
          style={{
            color: "#78716c",
            fontFamily: "Menlo",
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {card.eyebrow}
        </Text>
      </View>
      <Text
        style={{
          color: "#1c1917",
          fontFamily: "Georgia",
          fontStyle: "italic",
          fontWeight: "300",
          fontSize: 36,
          textAlign: "center",
          lineHeight: 42,
          marginBottom: 18,
        }}
      >
        {card.title}
      </Text>
      <Text
        style={{
          color: "#44403c",
          fontSize: 16,
          lineHeight: 26,
          fontWeight: "300",
          textAlign: "center",
          maxWidth: 320,
        }}
      >
        {card.body}
      </Text>
    </View>
  );
}

export default function Welcome() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Card>>(null);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
    if (i !== index) setIndex(i);
  };

  const next = () => {
    if (index < CARDS.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      router.push("/(auth)/sign-in");
    }
  };

  const skip = () => router.push("/(auth)/sign-in");

  const isLast = index === CARDS.length - 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: LIGHT_BG }}>
      {/* Skip — top right, hidden on the last card */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          paddingHorizontal: 20,
          paddingTop: 8,
          height: 40,
        }}
      >
        {!isLast && (
          <Pressable onPress={skip} style={{ padding: 8 }}>
            <Text
              style={{
                color: "#a8a29e",
                fontFamily: "Menlo",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 1.5,
              }}
            >
              skip
            </Text>
          </Pressable>
        )}
      </View>

      {/* Paged scroller */}
      <View style={{ flex: 1, justifyContent: "center" }}>
        <FlatList
          ref={listRef}
          data={CARDS}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c.key}
          renderItem={({ item }) => <OnboardingCard card={item} />}
          onScroll={onScroll}
          scrollEventThrottle={32}
          getItemLayout={(_, i) => ({
            length: SCREEN_W,
            offset: SCREEN_W * i,
            index: i,
          })}
        />
      </View>

      {/* Page dots */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
          marginBottom: 20,
        }}
      >
        {CARDS.map((c, i) => {
          const active = i === index;
          return (
            <View
              key={c.key}
              style={{
                width: active ? 18 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: active ? "#7c3aed" : "#d6d3d1",
              }}
            />
          );
        })}
      </View>

      {/* CTA */}
      <View
        style={{
          paddingHorizontal: 32,
          paddingBottom: 24,
        }}
      >
        <Pressable
          onPress={next}
          style={{
            backgroundColor: "#8b5cf6",
            paddingVertical: 14,
            borderRadius: 999,
            alignItems: "center",
          }}
        >
          <Text
            style={{ color: "#fff", fontWeight: "500", fontSize: 15 }}
          >
            {isLast ? "Begin" : "Next"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
