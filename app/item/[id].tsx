import { useMemo } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  AtSign,
  Camera,
  Check,
  ExternalLink,
  Film,
  Globe,
  MessageSquareQuote,
  Music2,
  Pin,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Item, Source } from "@/lib/items";
import { useItems } from "@/lib/itemsStore";
import { useTheme } from "@/lib/themeStore";
import { categoryStyle } from "@/lib/category";
import { hash } from "@/lib/hash";
import { timeAgo } from "@/lib/time";
import * as haptics from "@/lib/haptics";

const sourceIcon = (s: Source): LucideIcon => {
  switch (s) {
    case "youtube":
      return Film;
    case "instagram":
      return Camera;
    case "tiktok":
      return Music2;
    case "twitter":
      return AtSign;
    case "thought":
      return MessageSquareQuote;
    default:
      return Globe;
  }
};

function gradientFor(seed: string): { bg: string; accent: string } {
  const h = hash(seed);
  const hue1 = h % 360;
  const hue2 = (hue1 + 40 + (h % 80)) % 360;
  return {
    bg: `hsl(${hue1}, 55%, 22%)`,
    accent: `hsl(${hue2}, 80%, 70%)`,
  };
}

export default function ItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { tokens } = useTheme();
  const { items, toggleWatched, toggleArchived, togglePinned, deleteItem } =
    useItems();

  const item: Item | undefined = useMemo(
    () => items.find((i) => i.id === id),
    [items, id]
  );

  if (!item) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tokens.bg }}>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <Text
            style={{
              color: tokens.txtMuted,
              fontFamily: "Georgia",
              fontStyle: "italic",
              fontSize: 18,
              marginBottom: 8,
            }}
          >
            Not in your library.
          </Text>
          <Text
            style={{
              color: tokens.txtFaint,
              fontSize: 12,
              fontWeight: "300",
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            This item may have been deleted on another device.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={{
              borderColor: tokens.glassBorder,
              borderWidth: 1,
              paddingHorizontal: 18,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Text
              style={{
                color: tokens.txtMuted,
                fontSize: 12,
                textTransform: "uppercase",
                letterSpacing: 1.5,
                fontFamily: "Menlo",
              }}
            >
              back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const Icon = sourceIcon(item.source);
  const isThought = item.type === "thought";
  const isReflection = item.type === "reflection";
  const isIntention = item.type === "intention";
  const cs = categoryStyle(item.category, tokens.isLight);
  const grad = gradientFor(item.id);

  let host = item.url ?? "";
  try {
    if (item.url) host = new URL(item.url).host.replace(/^www\./, "");
  } catch {
    // bad URL — fall back to the raw string
  }

  const openLink = () => {
    if (item.url) Linking.openURL(item.url).catch(() => {});
  };

  const confirmDelete = () => {
    haptics.warn();
    Alert.alert(
      isIntention
        ? "Clear this intention?"
        : isReflection
          ? "Clear this reflection?"
          : "Delete this permanently?",
      undefined,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteItem(item.id);
            router.back();
          },
        },
      ]
    );
  };

  const onWatched = () => {
    haptics.tap();
    toggleWatched(item.id);
  };
  const onArchived = () => {
    haptics.tap();
    toggleArchived(item.id);
  };
  const onPinned = () => {
    haptics.tap();
    togglePinned(item.id);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 120,
        }}
      >
        {/* Top bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: tokens.glassBorder,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowLeft size={16} color={tokens.txtMuted} />
          </Pressable>
          {!isIntention && !isReflection && (
            <Pressable
              onPress={onPinned}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: item.pinned
                  ? tokens.isLight
                    ? "rgba(245,158,11,0.5)"
                    : "rgba(252,211,77,0.4)"
                  : tokens.glassBorder,
                backgroundColor: item.pinned
                  ? tokens.isLight
                    ? "rgba(254,243,199,0.7)"
                    : "rgba(252,211,77,0.12)"
                  : "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Pin
                size={16}
                color={
                  item.pinned
                    ? tokens.isLight
                      ? "#b45309"
                      : "#fcd34d"
                    : tokens.txtMuted
                }
                fill={
                  item.pinned
                    ? tokens.isLight
                      ? "#f59e0b"
                      : "#fcd34d"
                    : "none"
                }
              />
            </Pressable>
          )}
        </View>

        {/* Hero — thumbnail + tile or generative gradient */}
        {!isThought && !isIntention && !isReflection && (
          <Pressable
            onPress={openLink}
            disabled={!item.url}
            style={{
              width: "100%",
              aspectRatio: 16 / 9,
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: grad.bg,
              marginBottom: 20,
            }}
          >
            {item.thumbnail ? (
              <Image
                source={{ uri: item.thumbnail }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={42} color={grad.accent} />
              </View>
            )}
          </Pressable>
        )}

        {/* Category tag */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: cs.dot,
            }}
          />
          <Text
            style={{
              color: cs.tint,
              fontFamily: "Menlo",
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {item.category}
          </Text>
          <Text
            style={{
              color: tokens.txtFaint,
              fontFamily: "Menlo",
              fontSize: 10,
            }}
          >
            · {timeAgo(item.createdAt)}
          </Text>
        </View>

        {/* Title or quote */}
        {isThought || isIntention || isReflection ? (
          <Text
            style={{
              color: tokens.txt,
              fontFamily: "Georgia",
              fontStyle: "italic",
              fontSize: 22,
              lineHeight: 30,
              marginBottom: 8,
            }}
          >
            "{item.sparkNote}"
          </Text>
        ) : (
          <Text
            style={{
              color: tokens.txt,
              fontWeight: "500",
              fontSize: 22,
              lineHeight: 28,
              marginBottom: 8,
            }}
          >
            {item.title || host}
          </Text>
        )}

        {item.channel && (
          <Text
            style={{
              color: tokens.txtSubtle,
              fontFamily: "Menlo",
              fontSize: 12,
              marginBottom: 12,
            }}
          >
            {item.channel}
          </Text>
        )}

        {/* Summary */}
        {item.summary && item.summary !== item.sparkNote && (
          <Text
            style={{
              color: tokens.txtMuted,
              fontSize: 15,
              lineHeight: 22,
              fontWeight: "300",
              marginTop: 8,
            }}
          >
            {item.summary}
          </Text>
        )}

        {/* Key takeaway */}
        {item.keyTakeaway && (
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              alignItems: "flex-start",
              marginTop: 20,
              padding: 14,
              borderRadius: 12,
              backgroundColor: tokens.isLight
                ? "rgba(254,243,199,0.6)"
                : "rgba(252,211,77,0.08)",
              borderWidth: 1,
              borderColor: tokens.isLight
                ? "rgba(252,211,77,0.4)"
                : "rgba(252,211,77,0.2)",
            }}
          >
            <Star
              size={14}
              color={tokens.isLight ? "#f59e0b" : "#fcd34d"}
              fill={tokens.isLight ? "#f59e0b" : "#fcd34d"}
              style={{ marginTop: 3 }}
            />
            <Text
              style={{
                color: tokens.isLight ? "#78350f" : "#fde68a",
                fontSize: 14,
                lineHeight: 20,
                fontWeight: "300",
                flex: 1,
              }}
            >
              {item.keyTakeaway}
            </Text>
          </View>
        )}

        {/* Spark note (if not a thought — thought IS the spark note) */}
        {!isThought && item.sparkNote && (
          <View
            style={{
              marginTop: 20,
              paddingLeft: 14,
              borderLeftWidth: 3,
              borderLeftColor: tokens.isLight
                ? "rgba(245,158,11,0.5)"
                : "rgba(252,211,77,0.4)",
            }}
          >
            <Text
              style={{
                color: tokens.txtSubtle,
                fontFamily: "Menlo",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 1.5,
                marginBottom: 6,
              }}
            >
              what caught your eye
            </Text>
            <Text
              style={{
                color: tokens.txtMuted,
                fontFamily: "Georgia",
                fontStyle: "italic",
                fontSize: 14,
                lineHeight: 22,
              }}
            >
              "{item.sparkNote}"
            </Text>
          </View>
        )}

        {/* Open link button */}
        {item.url && (
          <Pressable
            onPress={openLink}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              backgroundColor: "#8b5cf6",
              paddingVertical: 14,
              paddingHorizontal: 20,
              borderRadius: 999,
              marginTop: 28,
            }}
          >
            <ExternalLink size={16} color="#fff" />
            <Text style={{ color: "#fff", fontSize: 15, fontWeight: "500" }}>
              Open {host || "link"}
            </Text>
          </Pressable>
        )}

        {/* Action row */}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderColor: tokens.divider,
          }}
        >
          {/* Watched / unwatched — hidden on intentions/reflections */}
          {!isIntention && !isReflection && (
            <Pressable
              onPress={onWatched}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: tokens.glassBorder,
              }}
            >
              <Check
                size={14}
                color={
                  item.watched
                    ? tokens.isLight
                      ? "#059669"
                      : "#6ee7b7"
                    : tokens.txtMuted
                }
              />
              <Text
                style={{
                  color: tokens.txtMuted,
                  fontSize: 12,
                  fontFamily: "Menlo",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                {item.watched ? "watched" : "mark watched"}
              </Text>
            </Pressable>
          )}

          {!isIntention && !isReflection && (
            <Pressable
              onPress={onArchived}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: tokens.glassBorder,
              }}
            >
              {item.archived ? (
                <ArchiveRestore size={14} color={tokens.txtMuted} />
              ) : (
                <Archive size={14} color={tokens.txtMuted} />
              )}
              <Text
                style={{
                  color: tokens.txtMuted,
                  fontSize: 12,
                  fontFamily: "Menlo",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                {item.archived ? "unarchive" : "archive"}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={confirmDelete}
            style={{
              flex: isIntention || isReflection ? 1 : 0,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: tokens.isLight
                ? "rgba(244,63,94,0.3)"
                : "rgba(244,63,94,0.4)",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
            }}
          >
            <Trash2
              size={14}
              color={tokens.isLight ? "#be123c" : "#fecdd3"}
            />
            {(isIntention || isReflection) && (
              <Text
                style={{
                  color: tokens.isLight ? "#be123c" : "#fecdd3",
                  fontSize: 12,
                  fontFamily: "Menlo",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                clear
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
