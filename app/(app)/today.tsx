import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Compass, Moon, Star, Sun } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/lib/themeStore";
import { useItems } from "@/lib/itemsStore";
import { useCurrentPhase } from "@/lib/phase";
import { dayKey, formatDate } from "@/lib/time";
import { IntentionBlock } from "@/components/today/IntentionBlock";
import { SurfacedBlock } from "@/components/today/SurfacedBlock";
import { ReflectionBlock } from "@/components/today/ReflectionBlock";
import { ProfilePanel } from "@/components/shared/ProfilePanel";

const greetingMap = {
  morning: "good morning",
  afternoon: "good afternoon",
  evening: "good evening",
} as const;

export default function Today() {
  const { tokens, mode, cycleMode } = useTheme();
  const phase = useCurrentPhase();
  const [showProfile, setShowProfile] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const {
    items,
    refresh,
    todaysIntention,
    todaysReflection,
    surfacedItem,
    saveIntention,
    saveReflection,
    deleteItem,
    processing,
    processStage,
    error,
  } = useItems();

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  // "saved 3 things last night" — only relevant in the morning phase, only
  // if there's an intention not yet set. Disappears once the user has
  // engaged with the day.
  const lastNightCount = useMemo(() => {
    if (phase !== "morning" || todaysIntention) return 0;
    const today = dayKey(Date.now());
    const yesterdayKey = dayKey(Date.now() - 24 * 60 * 60 * 1000);
    return items.filter(
      (i) =>
        (i.type === "link" || i.type === "thought") &&
        !i.archived &&
        dayKey(i.createdAt) === yesterdayKey &&
        dayKey(i.createdAt) !== today
    ).length;
  }, [items, phase, todaysIntention]);

  const ModeIcon = mode === "light" ? Sun : Moon;
  const modeButtonBg =
    mode === "light"
      ? "#fef3c7"
      : mode === "twilight"
        ? "rgba(139,92,246,0.2)"
        : "rgba(245,158,11,0.2)";
  const modeButtonBorder =
    mode === "light"
      ? "#fde68a"
      : mode === "twilight"
        ? "rgba(167,139,250,0.4)"
        : "rgba(251,191,36,0.4)";
  const modeIconColor =
    mode === "light" ? "#b45309" : mode === "twilight" ? "#ddd6fe" : "#fde68a";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 32,
          paddingBottom: 120,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tokens.txtSubtle}
          />
        }
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 32,
          }}
        >
          <View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <Compass size={16} color={tokens.isLight ? "#7c3aed" : "#ddd6fe"} />
              <Text
                style={{
                  color: tokens.txt,
                  fontFamily: "Georgia",
                  fontStyle: "italic",
                  fontSize: 36,
                  fontWeight: "300",
                }}
              >
                today
              </Text>
            </View>
            <Text
              style={{
                color: tokens.txtSubtle,
                fontFamily: "Menlo",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {greetingMap[phase]} · {formatDate(Date.now())}
              {lastNightCount > 0 && (
                <Text style={{ color: tokens.isLight ? "#6d28d9" : "#ddd6fe" }}>
                  {" · "}
                  {lastNightCount} from last night
                </Text>
              )}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={cycleMode}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: modeButtonBg,
                borderColor: modeButtonBorder,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ModeIcon size={16} color={modeIconColor} />
            </Pressable>
            <Pressable
              onPress={() => setShowProfile(true)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: tokens.isLight
                  ? "rgba(196,181,253,0.4)"
                  : "rgba(167,139,250,0.4)",
                borderColor: tokens.isLight
                  ? "rgba(167,139,250,0.5)"
                  : "rgba(196,181,253,0.4)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Star
                size={14}
                color={tokens.isLight ? "#6d28d9" : "#fff"}
                fill={tokens.isLight ? "#6d28d9" : "#fff"}
              />
            </Pressable>
          </View>
        </View>

        {/* Three blocks */}
        <View style={{ gap: 20 }}>
          <IntentionBlock
            intention={todaysIntention}
            emphasized={phase === "morning"}
            processing={processing}
            processStage={processStage}
            onSave={saveIntention}
            onDelete={deleteItem}
          />
          <SurfacedBlock
            intention={todaysIntention}
            surfacedItem={surfacedItem}
            surfacedReason={todaysIntention?.surfacedReason}
            emphasized={phase === "afternoon"}
          />
          <ReflectionBlock
            reflection={todaysReflection}
            intention={todaysIntention}
            emphasized={phase === "evening"}
            processing={processing}
            processStage={processStage}
            onSave={saveReflection}
            onDelete={deleteItem}
          />
          {error && (
            <Text
              style={{
                color: tokens.isLight ? "#be123c" : "#fecdd3",
                fontSize: 12,
                fontWeight: "300",
                paddingHorizontal: 8,
              }}
            >
              {error}
            </Text>
          )}
        </View>

        <Text
          style={{
            color: tokens.txtVeryFaint,
            fontFamily: "Menlo",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 3,
            textAlign: "center",
            paddingTop: 48,
          }}
        >
          today · the only three rituals that matter
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
      <ProfilePanel
        visible={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </SafeAreaView>
  );
}
