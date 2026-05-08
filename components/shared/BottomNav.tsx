import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Layers } from "lucide-react-native";
import { useRouter, useSegments } from "expo-router";
import { useTheme } from "@/lib/themeStore";

// Floating pill at the bottom — the prototype's BottomNav shape ported to
// RN. drift / today are the two destinations. Persistent across both
// routes; not rendered on auth screens or the profile modal.
export function BottomNav() {
  const { tokens } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();

  // Hide outside the (app) group — auth screens and the profile modal
  // don't need it. Typed routes give useSegments a tight tuple type, so
  // we widen via a string cast to read by index without TS complaints.
  const segs = segments as readonly string[];
  if (segs[0] !== "(app)") return null;
  const current = segs[1] ?? "today";

  const navBg = tokens.isLight
    ? "rgba(255,255,255,0.85)"
    : "rgba(0,0,0,0.55)";
  const navBorder = tokens.isLight
    ? "rgba(120,113,108,0.5)"
    : "rgba(255,255,255,0.15)";

  const Tab = ({
    id,
    icon: Icon,
    label,
  }: {
    id: "drift" | "today";
    icon: typeof Compass;
    label: string;
  }) => {
    const active = current === id;
    return (
      <Pressable
        onPress={() => router.replace(`/(app)/${id}`)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: active ? "#7c3aed" : "transparent",
        }}
      >
        <Icon
          size={14}
          color={active ? "#fff" : tokens.txtSubtle}
        />
        <Text
          style={{
            color: active ? "#fff" : tokens.txtSubtle,
            fontSize: 13,
            fontWeight: active ? "500" : "300",
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: Math.max(insets.bottom, 12) + 8,
        alignItems: "center",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          gap: 4,
          backgroundColor: navBg,
          borderColor: navBorder,
          borderWidth: 1,
          borderRadius: 999,
          padding: 6,
          shadowColor: "#000",
          shadowOpacity: 0.4,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 12,
        }}
      >
        <Tab id="drift" icon={Layers} label="drift" />
        <Tab id="today" icon={Compass} label="today" />
      </View>
    </View>
  );
}
