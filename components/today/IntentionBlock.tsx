import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Edit3, Sparkles, Target, Trash2 } from "lucide-react-native";
import { Item } from "@/lib/items";
import { useTheme } from "@/lib/themeStore";
import { categoryStyle } from "@/lib/category";
import { BlockShell } from "./BlockShell";

type Props = {
  intention: Item | undefined;
  emphasized: boolean;
  processing: boolean;
  processStage: string;
  onSave: (text: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function IntentionBlock({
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
    if (intention && editing) setText(intention.sparkNote);
    else if (!intention) setText("");
  }, [intention, editing]);

  const headerColor = tokens.isLight ? "#6d28d9" : "#ddd6fe";

  const handleSave = async () => {
    if (!text.trim() || processing) return;
    await onSave(text.trim());
    setEditing(false);
    setText("");
  };

  const handleDelete = () => {
    if (!intention) return;
    Alert.alert("Clear today's intention?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => onDelete(intention.id),
      },
    ]);
  };

  // Input mode: no intention yet, OR explicitly editing.
  if (!intention || editing) {
    return (
      <BlockShell
        emphasized={emphasized}
        icon={Target}
        label="intention"
        headerColor={headerColor}
      >
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="what's pulling you today?"
          placeholderTextColor={tokens.txtFaint}
          editable={!processing}
          autoFocus={editing}
          multiline
          // Audit fix #3: Enter saves, Shift+Enter inserts newline. Same
          // shortcut as ReflectionBlock for consistency. blurOnSubmit triggers
          // onSubmitEditing on the bare-Enter case; multi-line content can be
          // pasted but not entered with the soft keyboard's return key.
          blurOnSubmit
          onSubmitEditing={handleSave}
          returnKeyType="done"
          style={{
            color: tokens.txt,
            fontSize: 16,
            fontWeight: "300",
            minHeight: 50,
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
                  {processStage || "thinking"}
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
                {intention ? "edit · tap save" : "one sentence is enough"}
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
                {intention ? "rethink" : "set"}
              </Text>
            </Pressable>
          </View>
        </View>
      </BlockShell>
    );
  }

  // Display mode.
  const cs = categoryStyle(intention.category, tokens.isLight);
  return (
    <BlockShell
      emphasized={emphasized}
      icon={Target}
      label="intention"
      headerColor={headerColor}
    >
      <Text
        style={{
          color: tokens.txt,
          fontFamily: "Georgia",
          fontStyle: "italic",
          fontSize: 20,
          lineHeight: 28,
        }}
      >
        {intention.sparkNote}
      </Text>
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
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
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
              letterSpacing: 1.5,
            }}
          >
            {intention.category}
          </Text>
        </View>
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
              rethink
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
