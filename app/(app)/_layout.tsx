import { Tabs } from "expo-router";
import { Compass, Sun } from "lucide-react-native";

// Phase 1 Step 1: a minimal Tabs layout so authenticated users land
// somewhere. The custom BottomNav (mode toggle + profile star in header,
// drift/today switcher in footer) lands in Step 2 alongside the real
// screens.
export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#faf9f7", borderTopColor: "#e7e5e4" },
        tabBarActiveTintColor: "#7c3aed",
        tabBarInactiveTintColor: "#a8a29e",
      }}
    >
      <Tabs.Screen
        name="today"
        options={{
          title: "Today",
          tabBarIcon: ({ color, size }) => <Sun color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="drift"
        options={{
          title: "Drift",
          tabBarIcon: ({ color, size }) => (
            <Compass color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="capture"
        options={{ title: "Capture", href: null }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", href: null }}
      />
    </Tabs>
  );
}
