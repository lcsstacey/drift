import { ActivityIndicator, Pressable, Text, View } from "react-native";
import {
  AtSign,
  Camera,
  ExternalLink,
  Film,
  Globe,
  MessageSquareQuote,
  Music2,
  Shuffle,
  Star,
  type LucideIcon,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { Item, Source } from "@/lib/items";
import { useTheme } from "@/lib/themeStore";
import { useItems } from "@/lib/itemsStore";
import { categoryStyle } from "@/lib/category";
import { timeAgo } from "@/lib/time";
import { BlockShell } from "./BlockShell";

type Props = {
  intention: Item | undefined;
  surfacedItem: Item | undefined;
  surfacedReason: string | undefined;
  emphasized: boolean;
};

// Lucide dropped brand-specific icons (Instagram/Twitter/Youtube) for
// trademark reasons. We fall back to neutral glyphs that read clearly.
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

export function SurfacedBlock({
  intention,
  surfacedItem,
  surfacedReason,
  emphasized,
}: Props) {
  const { tokens } = useTheme();
  const router = useRouter();
  const { rerollSurfaced, processing, processStage } = useItems();
  const isRerolling = processing && processStage === "finding another";

  const headerColor = tokens.isLight ? "#b45309" : "#fde68a";

  const headerProps = {
    emphasized,
    icon: Star,
    label: "from your library",
    headerColor,
  } as const;

  if (!intention) {
    return (
      <BlockShell {...headerProps}>
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <Star size={16} color={tokens.txtFaint} style={{ opacity: 0.5 }} />
          <Text
            style={{
              color: tokens.txtFaint,
              fontFamily: "Georgia",
              fontStyle: "italic",
              fontSize: 14,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            your morning intention pulls a thread through your library.
          </Text>
          <Text
            style={{
              color: tokens.txtFaint,
              fontSize: 12,
              fontWeight: "300",
              marginTop: 4,
              textAlign: "center",
            }}
          >
            set one above to surface what fits.
          </Text>
        </View>
      </BlockShell>
    );
  }

  if (!surfacedItem) {
    return (
      <BlockShell {...headerProps}>
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <Star size={16} color={tokens.txtFaint} style={{ opacity: 0.5 }} />
          <Text
            style={{
              color: tokens.txtFaint,
              fontFamily: "Georgia",
              fontStyle: "italic",
              fontSize: 14,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            nothing in your library threads to this yet.
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              marginTop: 4,
            }}
          >
            <Text
              style={{
                color: tokens.txtFaint,
                fontSize: 12,
                fontWeight: "300",
              }}
            >
              the more you save, the better this gets.
            </Text>
            <Pressable onPress={() => router.push("/(app)/drift")}>
              <Text
                style={{
                  color: tokens.txtSubtle,
                  fontSize: 12,
                  textDecorationLine: "underline",
                }}
              >
                head to drift
              </Text>
            </Pressable>
          </View>
        </View>
      </BlockShell>
    );
  }

  const Icon = sourceIcon(surfacedItem.source);
  const isThought = surfacedItem.type === "thought";
  const cs = categoryStyle(surfacedItem.category, tokens.isLight);
  let host = surfacedItem.url ?? "";
  try {
    if (surfacedItem.url) {
      host = new URL(surfacedItem.url).host.replace(/^www\./, "");
    }
  } catch {
    // bad URL → fall back to the raw string
  }

  // Tap → detail (mirrors ItemCard). The detail screen has an explicit
  // "Open <host>" button for users who want to leave the app.
  const openDetail = () => router.push(`/item/${surfacedItem.id}`);

  return (
    <BlockShell {...headerProps}>
      {surfacedReason && (
        <Text
          style={{
            color: tokens.txtMuted,
            fontFamily: "Georgia",
            fontStyle: "italic",
            fontSize: 14,
            lineHeight: 22,
            marginBottom: 16,
          }}
        >
          "{surfacedReason}"
        </Text>
      )}
      <Pressable
        onPress={openDetail}
        style={{
          flexDirection: "row",
          gap: 12,
          padding: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: tokens.divider,
          backgroundColor: tokens.isLight
            ? "rgba(255,255,255,0.4)"
            : "rgba(255,255,255,0.02)",
        }}
      >
        <View
          style={{
            width: 80,
            height: 56,
            borderRadius: 8,
            backgroundColor: tokens.isLight ? "#e7e5e4" : "#292524",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isThought ? (
            <MessageSquareQuote size={18} color={tokens.txtMuted} />
          ) : (
            <Icon size={18} color={tokens.txtMuted} />
          )}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          {isThought ? (
            <Text
              style={{
                color: tokens.txt,
                fontFamily: "Georgia",
                fontStyle: "italic",
                fontSize: 14,
                lineHeight: 20,
              }}
              numberOfLines={2}
            >
              "{surfacedItem.sparkNote}"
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
                }}
                numberOfLines={2}
              >
                {surfacedItem.title || host}
              </Text>
              {surfacedItem.url && (
                <ExternalLink size={12} color={tokens.txtFaint} />
              )}
            </View>
          )}
          <Text
            style={{
              color: tokens.txtMuted,
              fontSize: 12,
              fontWeight: "300",
              marginTop: 6,
              lineHeight: 18,
            }}
            numberOfLines={3}
          >
            {surfacedItem.summary}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 8,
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
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 1.5,
              }}
            >
              {surfacedItem.category}
            </Text>
            <Text
              style={{
                color: tokens.txtFaint,
                fontFamily: "Menlo",
                fontSize: 10,
              }}
            >
              · {timeAgo(surfacedItem.createdAt)}
            </Text>
          </View>
        </View>
      </Pressable>

      {/* Audit suggestion #10: let the user re-roll if it doesn't fit */}
      <Pressable
        onPress={rerollSurfaced}
        disabled={processing}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: 12,
          paddingVertical: 8,
          opacity: processing && !isRerolling ? 0.3 : 1,
        }}
      >
        {isRerolling ? (
          <ActivityIndicator
            size="small"
            color={tokens.txtSubtle}
          />
        ) : (
          <Shuffle size={11} color={tokens.txtSubtle} />
        )}
        <Text
          style={{
            color: tokens.txtSubtle,
            fontFamily: "Menlo",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 1.5,
          }}
        >
          {isRerolling ? "finding another" : "find another"}
        </Text>
      </Pressable>
    </BlockShell>
  );
}
