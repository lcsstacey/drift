import { Text, View } from "react-native";
import { useTheme } from "@/lib/themeStore";

type Props = {
  filter: "inbox" | "pinned" | "watched" | "archive";
  hasItems: boolean;
  search: string;
};

// Microcopy preserved from the prototype — this voice is part of the brand.
function copyFor(props: Props): { message: string; sub: string } {
  if (props.search.trim()) {
    return {
      message: "Nothing surfaces.",
      sub: `No item matches "${props.search}".`,
    };
  }
  if (props.hasItems) {
    if (props.filter === "pinned") {
      return {
        message: "Nothing pinned yet.",
        sub: "Tap the pin on something you want to keep close.",
      };
    }
    if (props.filter === "watched") {
      return {
        message: "Nothing watched yet.",
        sub: "Items you've finished will rest here.",
      };
    }
    if (props.filter === "archive") {
      return {
        message: "Archive is empty.",
        sub: "Nothing tucked away.",
      };
    }
    return {
      message: "Inbox cleared.",
      sub: "Everything's been seen or filed.",
    };
  }
  return {
    message: "Your library is quiet.",
    sub: "Paste a link or write a thought above to begin.",
  };
}

export function EmptyState(props: Props) {
  const { tokens } = useTheme();
  const { message, sub } = copyFor(props);

  return (
    <View style={{ alignItems: "center", paddingVertical: 64 }}>
      <Text
        style={{
          color: tokens.txtMuted,
          fontFamily: "Georgia",
          fontStyle: "italic",
          fontSize: 18,
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        {message}
      </Text>
      <Text
        style={{
          color: tokens.txtFaint,
          fontSize: 12,
          fontWeight: "300",
          textAlign: "center",
        }}
      >
        {sub}
      </Text>
    </View>
  );
}
