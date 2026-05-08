import { Pressable, Text, View } from "react-native";
import { useAuth } from "@/lib/auth";
import { useCurrentPhase } from "@/lib/phase";

// Placeholder. Real implementation lands in Phase 1 Step 2.
export default function Today() {
  const { signOut, session } = useAuth();
  const phase = useCurrentPhase();
  return (
    <View className="flex-1 items-center justify-center px-6 bg-bg-light">
      <Text className="font-serif italic text-3xl text-stone-900 mb-2">
        today
      </Text>
      <Text className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-1">
        {phase}
      </Text>
      <Text className="text-[11px] text-stone-400 mb-12">
        signed in as {session?.user.email ?? session?.user.id ?? "—"}
      </Text>
      <Pressable
        onPress={signOut}
        className="border border-stone-300 px-5 py-2 rounded-full"
      >
        <Text className="text-stone-700 text-xs uppercase tracking-wider">
          Sign out
        </Text>
      </Pressable>
    </View>
  );
}
