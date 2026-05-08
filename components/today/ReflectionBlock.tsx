import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { BookOpen, Edit3, Sparkles, Trash2 } from "lucide-react-native";
import { Item } from "@/lib/items";
import { useTheme } from "@/lib/themeStore";
import { timeAgo } from "@/lib/time";
import { BlockShell } from "./BlockShell";

type Props = {
  reflection: Item | undefined;
  intention: Item | undefined;
  emphasized: boolean;
  processing: boolean;
  processStage: string;
  onSave: (text: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function ReflectionBlock({
  reflection,
  intention,
  emphasized,
  processing,
  processStage,
  onSave,
  onDelete,
}: Props) {
  const { tokens } = useTheme();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    if (reflection && editing) setText(reflection.sparkNote);
    else if (!reflection) setText("");
  }, [reflection, editing]);

  const headerColor = tokens.isLight ? "#be123c" : "#fecdd3";

  const handleSave = async () => {
    if (!text.trim() || processing) return;
    await onSave(text.trim());
    setEditing(false);
    setText("");
  };

  const handleDelete = () => {
    if (!reflection) return;
    Alert.alert("Clear today's reflection?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => onDelete(reflection.id),
      },
    ]);
  };

  // Input mode.
  if (!reflection || editing) {
    return (
      <BlockShell
        emphasized={emphasized}
        icon={BookOpen}
        label="reflection"
        headerColor={headerColor}
      >
        {intention && (
          <View
            style={{
              marginBottom: 16,
              paddingBottom: 16,
              borderBottomWidth: 1,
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
                marginBottom: 6,
              }}
            >
              this morning you wrote
            </Text>
            <Text
              style={{
                color: tokens.txtMuted,
                fontFamily: "Georgia",
                fontStyle: "italic",
                fontSize: 14,
                lineHeight: 20,
                opacity: 0.85,
              }}
            >
              "{intention.sparkNote}"
            </Text>
          </View>
        )}
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={
            intention
              ? "did the day move toward it? what stayed?"
              : "how was the day?"
          }
          placeholderTextColor={tokens.txtFaint}
          editable={!processing}
          autoFocus={editing}
          multiline
          style={{
            color: tokens.txt,
            fontSize: 14,
            fontWeight: "300",
            minHeight: 70,
            padding: 0,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderColor: tokens.divider,
          }}
        >
          <View
            style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            {processing ? (
              <>
                <ActivityIndicator size="small" color={headerColor} />
                <Text
                  style={{
                    color: headerColor,
                    fontFamily: "Menlo",
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 1.5,
                  }}
                >
                  {processStage || "settling"}
                </Text>
              </>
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
                tap save when ready
              </Text>
            )}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {editing && (
              <Pressable
                onPress={() => {
                  setEditing(false);
                  setText("");
                }}
                disabled={processing}
              >
                <Text
                  style={{
                    color: tokens.txtSubtle,
                    fontSize: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  cancel
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleSave}
              disabled={!text.trim() || processing}
              style={{
                backgroundColor: "#8b5cf6",
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 999,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                opacity: !text.trim() || processing ? 0.3 : 1,
              }}
            >
              <Sparkles size={14} color="#fff" />
              <Text
                style={{ color: "#fff", fontWeight: "500", fontSize: 14 }}
              >
                {reflection ? "rewrite" : "close the day"}
              </Text>
            </Pressable>
          </View>
        </View>
      </BlockShell>
    );
  }

  // Display mode.
  return (
    <BlockShell
      emphasized={emphasized}
      icon={BookOpen}
      label="reflection"
      headerColor={headerColor}
    >
      <Text
        style={{
          color: tokens.txt,
          fontFamily: "Georgia",
          fontStyle: "italic",
          fontSize: 16,
          lineHeight: 24,
        }}
      >
        "{reflection.sparkNote}"
      </Text>
      {reflection.summary && reflection.summary !== reflection.sparkNote && (
        <Text
          style={{
            color: tokens.txtMuted,
            fontSize: 12,
            fontWeight: "300",
            marginTop: 12,
          }}
        >
          {reflection.summary}
        </Text>
      )}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 16,
          paddingTop: 12,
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
          {timeAgo(reflection.createdAt)}
        </Text>
        <View style={{ flexDirection: "row", gap: 4 }}>
          <Pressable
            onPress={() => setEditing(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 4,
            }}
          >
            <Edit3 size={12} color={tokens.txtSubtle} />
            <Text style={{ color: tokens.txtSubtle, fontSize: 11 }}>
              rewrite
            </Text>
          </Pressable>
          <Pressable onPress={handleDelete} style={{ padding: 6 }}>
            <Trash2 size={12} color={tokens.txtSubtle} />
          </Pressable>
        </View>
      </View>
    </BlockShell>
  );
}
