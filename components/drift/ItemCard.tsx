import { Alert, Image, Linking, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import {
  Archive,
  ArchiveRestore,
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
import { Item, Source } from "@/lib/items";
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

// Hash-based gradient background — same algorithm as the prototype's
// GenerativeArt SVG, simplified for RN. Two HSL stops, deterministic per id.
function gradientFor(seed: string): { bg: string; accent: string } {
  const h = hash(seed);
  const hue1 = h % 360;
  const hue2 = (hue1 + 40 + (h % 80)) % 360;
  return {
    bg: `hsl(${hue1}, 55%, 22%)`,
    accent: `hsl(${hue2}, 80%, 70%)`,
  };
}

type Props = {
  item: Item;
  onWatched: () => void;
  onArchived: () => void;
  onPinned: () => void;
  onDelete: () => void;
};

export function ItemCard({
  item,
  onWatched,
  onArchived,
  onPinned,
  onDelete,
}: Props) {
  const { tokens } = useTheme();
  const router = useRouter();
  const Icon = sourceIcon(item.source);
  const isThought = item.type === "thought";

  let host = item.url ?? "";
  try {
    if (item.url) host = new URL(item.url).host.replace(/^www\./, "");
  } catch {
    // bad URL — fall back to raw string
  }

  const openLink = () => {
    if (item.url) Linking.openURL(item.url).catch(() => {});
  };

  // Tap on body navigates to the detail screen for re-reading. Thumbnail
  // tap still opens the URL — gives users a fast path to consume content
  // without an intermediate stop on the detail page.
  const openDetail = () => router.push(`/item/${item.id}`);

  const confirmDelete = () => {
    haptics.warn();
    Alert.alert("Delete this permanently?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete },
    ]);
  };

  const handleWatched = () => {
    haptics.tap();
    onWatched();
  };
  const handleArchived = () => {
    haptics.tap();
    onArchived();
  };
  const handlePinned = () => {
    haptics.tap();
    onPinned();
  };

  const cardStyle = {
    backgroundColor: tokens.glassBg,
    borderColor: tokens.glassBorder,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  };

  const grad = gradientFor(item.id);

  return (
    <View style={cardStyle}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {/* Thumbnail — image, generative tile, or thought avatar */}
        {!isThought ? (
          <Pressable
            onPress={openLink}
            disabled={!item.url}
            style={{
              width: 80,
              height: 56,
              borderRadius: 8,
              overflow: "hidden",
              backgroundColor: grad.bg,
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
                  backgroundColor: grad.bg,
                }}
              >
                <Icon size={18} color={grad.accent} />
              </View>
            )}
          </Pressable>
        ) : (
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: tokens.isLight
                ? "rgba(254,243,199,1)"
                : "rgba(252,211,77,0.15)",
              borderWidth: 1,
              borderColor: tokens.isLight
                ? "rgba(252,211,77,0.5)"
                : "rgba(252,211,77,0.3)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MessageSquareQuote
              size={14}
              color={tokens.isLight ? "#b45309" : "#fde68a"}
            />
          </View>
        )}

        {/* Body — tap navigates to detail */}
        <Pressable
          onPress={openDetail}
          style={{ flex: 1, minWidth: 0 }}
        >
          {isThought ? (
            <Text
              style={{
                color: tokens.txt,
                fontFamily: "Georgia",
                fontStyle: "italic",
                fontSize: 14,
                lineHeight: 20,
              }}
            >
              "{item.sparkNote}"
            </Text>
          ) : (
            <View
              style={{ flexDirection: "row", alignItems: "flex-start", gap: 4 }}
            >
              <Text
                style={{
                  color: tokens.txt,
                  fontWeight: "500",
                  fontSize: 14,
                  flex: 1,
                  lineHeight: 19,
                }}
                numberOfLines={2}
              >
                {item.title || host}
              </Text>
              {item.url && (
                <ExternalLink size={12} color={tokens.txtFaint} />
              )}
            </View>
          )}

          {item.channel && (
            <Text
              style={{
                color: tokens.txtSubtle,
                fontFamily: "Menlo",
                fontSize: 11,
                marginTop: 2,
              }}
            >
              {item.channel}
            </Text>
          )}

          <Text
            style={{
              color: tokens.txtMuted,
              fontSize: 12,
              fontWeight: "300",
              marginTop: isThought ? 8 : 6,
              lineHeight: 18,
            }}
          >
            {item.summary}
          </Text>

          {item.keyTakeaway && (
            <View
              style={{
                marginTop: 8,
                flexDirection: "row",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              <Star
                size={12}
                color={tokens.isLight ? "#f59e0b" : "#fcd34d"}
                fill={tokens.isLight ? "#f59e0b" : "#fcd34d"}
                style={{ marginTop: 2 }}
              />
              <Text
                style={{
                  color: tokens.isLight ? "#92400e" : "#fde68a",
                  fontSize: 11,
                  fontWeight: "300",
                  lineHeight: 17,
                  flex: 1,
                }}
              >
                {item.keyTakeaway}
              </Text>
            </View>
          )}

          {!isThought && item.sparkNote && (
            <Text
              style={{
                color: tokens.txtMuted,
                fontStyle: "italic",
                fontSize: 11,
                fontWeight: "300",
                marginTop: 8,
                paddingLeft: 10,
                borderLeftWidth: 2,
                borderLeftColor: tokens.isLight
                  ? "rgba(245,158,11,0.5)"
                  : "rgba(252,211,77,0.4)",
              }}
            >
              "{item.sparkNote}"
            </Text>
          )}
        </Pressable>
      </View>

      {/* Footer: timestamp + actions */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 12,
          paddingTop: 10,
          borderTopWidth: 1,
          borderColor: tokens.divider,
        }}
      >
        <Text
          style={{
            color: tokens.txtFaint,
            fontFamily: "Menlo",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 1.5,
          }}
        >
          {timeAgo(item.createdAt)}
        </Text>
        <View style={{ flexDirection: "row", gap: 4 }}>
          <Pressable onPress={handlePinned} style={{ padding: 6 }}>
            <Pin
              size={14}
              color={
                item.pinned
                  ? tokens.isLight
                    ? "#b45309"
                    : "#fcd34d"
                  : tokens.txtSubtle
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
          <Pressable onPress={handleWatched} style={{ padding: 6 }}>
            <Check
              size={14}
              color={
                item.watched
                  ? tokens.isLight
                    ? "#059669"
                    : "#6ee7b7"
                  : tokens.txtSubtle
              }
            />
          </Pressable>
          <Pressable onPress={handleArchived} style={{ padding: 6 }}>
            {item.archived ? (
              <ArchiveRestore size={14} color={tokens.txtSubtle} />
            ) : (
              <Archive size={14} color={tokens.txtSubtle} />
            )}
          </Pressable>
          <Pressable onPress={confirmDelete} style={{ padding: 6 }}>
            <Trash2 size={14} color={tokens.txtSubtle} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
