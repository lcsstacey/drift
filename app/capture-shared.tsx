import { Text, View } from "react-native";

// Phase 2 — share-extension deep-link target. The native share extension
// hands a URL off to this route. Real implementation lands in Phase 2.
export default function CaptureShared() {
  return (
    <View className="flex-1 items-center justify-center bg-bg-light">
      <Text className="text-stone-500 text-sm">
        captured from share sheet (Phase 2)
      </Text>
    </View>
  );
}
