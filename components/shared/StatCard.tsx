import { ReactNode } from "react";
import { Text, View } from "react-native";
import { useTheme } from "@/lib/themeStore";

type Props = {
  label: string;
  value: string | number;
  suffix?: string;
  icon?: ReactNode;
};

export function StatCard({ label, value, suffix, icon }: Props) {
  const { tokens } = useTheme();
  const cardBg = tokens.isLight ? "#fafaf9" : "rgba(255,255,255,0.04)";
  const cardBorder = tokens.isLight
    ? "#e7e5e4"
    : "rgba(255,255,255,0.1)";

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderColor: cardBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        flex: 1,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 2,
          marginBottom: 4,
        }}
      >
        {icon}
        <Text
          style={{
            color: tokens.txt,
            fontFamily: "Georgia",
            fontWeight: "300",
            fontSize: 22,
          }}
        >
          {value}
        </Text>
        {suffix && (
          <Text
            style={{
              color: tokens.txtMuted,
              fontFamily: "Menlo",
              fontSize: 12,
            }}
          >
            {suffix}
          </Text>
        )}
      </View>
      <Text
        style={{
          color: tokens.txtSubtle,
          fontFamily: "Menlo",
          fontSize: 9,
          textTransform: "uppercase",
          letterSpacing: 1.5,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
