import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Info, Link2, MessageSquareQuote, Sparkles } from "lucide-react-native";
import { useItems } from "@/lib/itemsStore";
import { useTheme } from "@/lib/themeStore";
import { detectSource } from "@/lib/youtube";

// The capture box from the prototype, ported to RN. URL on top, spark note
// below. Save button infers link-vs-thought from which fields are filled.
// Voice button is reserved for Phase 1 Step 3C.
export function CaptureForm() {
  const { tokens, mode } = useTheme();
  const { saveLink, saveThought, processing, processStage, error } = useItems();
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  const lockedHint = useMemo(() => {
    const t = url.trim();
    if (!t) return null;
    const s = detectSource(t);
    if (s === "instagram") return { name: "Instagram" };
    if (s === "tiktok") return { name: "TikTok" };
    return null;
  }, [url]);

  const canSave = !!(url.trim() || note.trim()) && !processing;
  const saveLabel = url.trim()
    ? "Save link"
    : note.trim()
      ? "Save thought"
      : "Save";

  const onSave = async () => {
    if (!canSave) return;
    if (url.trim()) {
      await saveLink({ url: url.trim(), sparkNote: note.trim() });
    } else {
      await saveThought(note.trim());
    }
    setUrl("");
    setNote("");
  };

  const statusText = processing ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <ActivityIndicator size="small" color="#a78bfa" />
      <Text
        style={{
          color: tokens.isLight ? "#6d28d9" : "#ddd6fe",
          fontFamily: "Menlo",
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: 1.5,
        }}
      >
        {processStage || "thinking"}
      </Text>
    </View>
  ) : (
    <Text
      style={{
        color: tokens.txtSubtle,
        fontFamily: "Menlo",
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: 1.5,
      }}
    >
      {url.trim()
        ? "tap save"
        : note.trim()
          ? "will save as a thought"
          : "a link, a thought, or both"}
    </Text>
  );

  return (
    <View style={{ marginBottom: 24 }}>
      <View
        style={{
          backgroundColor: tokens.glassBg,
          borderColor: tokens.glassBorder,
          borderWidth: 1,
          borderRadius: 22,
          overflow: "hidden",
        }}
      >
        {/* URL row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 16,
            paddingTop: 14,
            paddingBottom: 8,
          }}
        >
          <Link2 size={14} color={tokens.txtSubtle} />
          <TextInput
            value={url}
            onChangeText={setUrl}
            placeholder="paste a link..."
            placeholderTextColor={tokens.txtFaint}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!processing}
            style={{
              flex: 1,
              color: tokens.txt,
              fontSize: 16,
              padding: 0,
            }}
          />
        </View>

        {/* Spark note row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderTopWidth: 1,
            borderColor: tokens.divider,
          }}
        >
          <MessageSquareQuote size={14} color={tokens.txtSubtle} />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="what caught your eye? or just a thought..."
            placeholderTextColor={tokens.txtFaint}
            editable={!processing}
            style={{
              flex: 1,
              color: tokens.txt,
              fontSize: 14,
              padding: 0,
            }}
            onSubmitEditing={onSave}
            returnKeyType="done"
          />
        </View>

        {/* Locked-source hint */}
        {lockedHint && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderTopWidth: 1,
              borderColor: tokens.divider,
              backgroundColor: tokens.isLight
                ? "rgba(254,243,199,1)"
                : "rgba(245,158,11,0.1)",
            }}
          >
            <Info
              size={13}
              color={tokens.isLight ? "#b45309" : "#fde68a"}
              style={{ marginTop: 2 }}
            />
            <Text
              style={{
                color: tokens.isLight ? "#78350f" : "#fef3c7",
                fontSize: 11,
                fontWeight: "300",
                lineHeight: 16,
                flex: 1,
              }}
            >
              <Text style={{ fontWeight: "500" }}>{lockedHint.name}</Text>{" "}
              content is locked behind login — your note becomes the summary.
              Type what caught your eye.
            </Text>
          </View>
        )}

        {/* Status + save */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 18,
            paddingVertical: 10,
            borderTopWidth: 1,
            borderColor: tokens.divider,
            backgroundColor: tokens.isLight
              ? "rgba(245,245,244,0.7)"
              : "rgba(0,0,0,0.3)",
          }}
        >
          {statusText}
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            style={{
              backgroundColor: "#8b5cf6",
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 999,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              opacity: canSave ? 1 : 0.3,
            }}
          >
            <Sparkles size={14} color="#fff" />
            <Text style={{ color: "#fff", fontWeight: "500", fontSize: 13 }}>
              {saveLabel}
            </Text>
          </Pressable>
        </View>
      </View>

      {error && (
        <Text
          style={{
            color: tokens.isLight ? "#be123c" : "#fecdd3",
            fontSize: 12,
            fontWeight: "300",
            paddingHorizontal: 8,
            marginTop: 12,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
