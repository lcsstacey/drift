import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function Welcome() {
  return (
    <View className="flex-1 items-center justify-center px-8 bg-bg-light">
      <Text className="font-serif italic text-6xl text-stone-900 mb-3">
        drift
      </Text>
      <Text className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-16">
        a quiet library for finds
      </Text>

      <Text className="text-base text-center text-stone-700 leading-7 max-w-sm mb-12">
        For the things you find at 1am.{"\n"}
        Save a link, a thought, a morning's intention.{"\n"}
        Let it surface when you need it.
      </Text>

      <Link href="/(auth)/sign-in" asChild>
        <Pressable className="bg-violet-500 px-10 py-3 rounded-full active:opacity-80">
          <Text className="text-white font-medium text-base">Begin</Text>
        </Pressable>
      </Link>
    </View>
  );
}
