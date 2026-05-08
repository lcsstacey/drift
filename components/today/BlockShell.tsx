import { ReactNode } from "react";
import { Text, View, ViewStyle } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { useTheme } from "@/lib/themeStore";
import { Mode } from "@/lib/theme";

type Props = {
  emphasized: boolean;
  icon: LucideIcon;
  label: string;
  headerColor: string;
  children: ReactNode;
};

// Audit fix #2: emphasis is additive, never subtractive. The non-emphasized
// blocks stay at full opacity and full interactivity. Only the emphasized
// block gets the breathing ring. The original prototype dimmed inactive
// blocks via `opacity-75 hover:opacity-100`, which broke on touch (no hover)
// and felt wrong while typing.
function ringFor(mode: Mode): ViewStyle {
  if (mode === "light") {
    return {
      shadowColor: "#8b5cf6",
      shadowOpacity: 0.35,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
      borderColor: "rgba(139,92,246,0.45)",
    };
  }
  if (mode === "twilight") {
    return {
      shadowColor: "#a78bfa",
      shadowOpacity: 0.5,
      shadowRadius: 28,
      shadowOffset: { width: 0, height: 0 },
      elevation: 10,
      borderColor: "rgba(167,139,250,0.55)",
    };
  }
  return {
    shadowColor: "#fbbf24",
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
    borderColor: "rgba(251,191,36,0.5)",
  };
}

export function BlockShell({
  emphasized,
  icon: Icon,
  label,
  headerColor,
  children,
}: Props) {
  const { tokens, mode } = useTheme();

  const baseStyle: ViewStyle = {
    backgroundColor: tokens.glassBg,
    borderColor: tokens.glassBorder,
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
  };

  const style = emphasized
    ? { ...baseStyle, ...ringFor(mode), borderWidth: 1 }
    : baseStyle;

  return (
    <View style={style}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 16,
        }}
      >
        <Icon size={14} color={headerColor} />
        <Text
          style={{
            color: headerColor,
            fontSize: 10,
            fontFamily: "Menlo",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {label}
        </Text>
      </View>
      {children}
    </View>
  );
}
