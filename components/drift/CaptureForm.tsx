import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Info,
  Link2,
  MessageSquareQuote,
  Mic,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react-native";
import { useItems } from "@/lib/itemsStore";
import { useTheme } from "@/lib/themeStore";
import { detectSource } from "@/lib/youtube";
import { useSpeechCapture } from "@/lib/voice";

// The capture box from the prototype, ported to RN. URL on top, spark note
// below. Save button infers link-vs-thought from which fields are filled.
// Mic on the spark-note row dictates straight into the note field via
// expo-speech-recognition; on stop, polish-voice cleans the transcript.
export function CaptureForm() {
  const { tokens } = useTheme();
  const { saveLink, saveThought, processing, processStage, error } = useItems();
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  const voice = useSpeechCapture({
    onLiveTranscript: (text) => setNote(text),
    onPolished: (polished) => setNote(polished),
  });

  const lockedHint = useMemo(() => {
    const t = url.trim();
    if (!t) return null;
    const s = detectSource(t);
    if (s === "instagram") return { name: "Instagram" };
    if (s === "tiktok") return { name: "TikTok" };
    return null;
  }, [url]);

  const busy = processing || voice.recording || voice.polishing;
  const canSave = !!(url.trim() || note.trim()) && !busy;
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

  const onMicPress = () => {
    if (voice.recording) {
      voice.stop();
    } else {
      // Reset note so the live transcript starts from a clean slate.
      setNote("");
      voice.start();
    }
  };

  const statusText = (() => {
    if (processing) {
      return (
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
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
      );
    }
    if (voice.polishing) {
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Wand2 size={12} color={tokens.isLight ? "#6d28d9" : "#ddd6fe"} />
          <Text
            style={{
              color: tokens.isLight ? "#6d28d9" : "#ddd6fe",
              fontFamily: "Menlo",
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 1.5,
            }}
          >
            polishing
          </Text>
        </View>
      );
    }
    if (voice.recording) {
      return (
        <Text
          style={{
            color: tokens.isLight ? "#be123c" : "#fecdd3",
            fontFamily: "Menlo",
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 1.5,
          }}
        >
          recording…
        </Text>
      );
    }
    return (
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
  })();

  // Mic button styling — rose-500 + ring while recording, neutral otherwise.
  const micBg = voice.recording
    ? "#f43f5e"
    : tokens.isLight
      ? "rgba(245,245,244,1)"
      : "rgba(255,255,255,0.1)";
  const micBorder = voice.recording
    ? "#f43f5e"
    : tokens.isLight
      ? "#d6d3d1"
      : "rgba(255,255,255,0.15)";
  const micIconColor = voice.recording
    ? "#fff"
    : tokens.isLight
      ? "#44403c"
      : "#fff";

  const notePlaceholder = voice.recording
    ? "listening..."
    : voice.polishing
      ? "polishing..."
      : "what caught your eye? or just a thought...";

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
            editable={!busy}
            style={{
              flex: 1,
              color: tokens.txt,
              fontSize: 16,
              padding: 0,
            }}
          />
        </View>

        {/* Spark note row + mic */}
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
            placeholder={notePlaceholder}
            placeholderTextColor={tokens.txtFaint}
            editable={!busy}
            style={{
              flex: 1,
              color: tokens.txt,
              fontSize: 14,
              padding: 0,
              opacity: voice.polishing ? 0.7 : 1,
            }}
            onSubmitEditing={onSave}
            returnKeyType="done"
          />
          <Pressable
            onPress={onMicPress}
            disabled={processing || voice.polishing}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: micBg,
              borderColor: micBorder,
              borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
              opacity: processing || voice.polishing ? 0.3 : 1,
            }}
          >
            {voice.recording ? (
              <Square size={12} color={micIconColor} fill={micIconColor} />
            ) : (
              <Mic size={14} color={micIconColor} />
            )}
          </Pressable>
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
              Speak or type what caught your eye.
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

      {(error || voice.error) && (
        <Text
          style={{
            color: tokens.isLight ? "#be123c" : "#fecdd3",
            fontSize: 12,
            fontWeight: "300",
            paddingHorizontal: 8,
            marginTop: 12,
          }}
        >
          {error || voice.error}
        </Text>
      )}
    </View>
  );
}
