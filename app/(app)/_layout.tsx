import { View } from "react-native";
import { Stack } from "expo-router";
import { useTheme } from "@/lib/themeStore";
import { BottomNav } from "@/components/shared/BottomNav";

// Stack with animations off so the drift↔today switch feels like tab
// swap rather than navigation. The BottomNav floats above as an overlay
// — it routes via router.replace, never push, so back-stack stays clean.
export default function AppLayout() {
  const { tokens } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "none",
          contentStyle: { backgroundColor: tokens.bg },
        }}
      >
        <Stack.Screen name="today" />
        <Stack.Screen name="drift" />
      </Stack>
      <BottomNav />
    </View>
  );
}
