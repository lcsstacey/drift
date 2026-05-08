import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

// Placeholder. Real implementation lands in Phase 1 Step 2.
export default function ItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View className="flex-1 items-center justify-center bg-bg-light">
      <Text className="text-stone-500 text-sm">item {id}</Text>
    </View>
  );
}
