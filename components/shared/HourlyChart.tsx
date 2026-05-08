import { Text, View } from "react-native";
import { useTheme } from "@/lib/themeStore";

type Props = {
  hourly: number[];
  peakHour: number | null;
};

function formatHour(h: number): string {
  if (h === 0) return "12am";
  if (h < 12) return `${h}am`;
  if (h === 12) return "12pm";
  return `${h - 12}pm`;
}

export function HourlyChart({ hourly, peakHour }: Props) {
  const { tokens } = useTheme();
  const max = Math.max(...hourly, 1);
  const trackBg = tokens.isLight ? "#fafaf9" : "rgba(255,255,255,0.03)";
  const trackBorder = tokens.isLight ? "#e7e5e4" : "rgba(255,255,255,0.1)";
  const emptyBar = tokens.isLight ? "#e7e5e4" : "rgba(255,255,255,0.06)";

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            color: tokens.txtSubtle,
            fontFamily: "Menlo",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          when you save
        </Text>
        {peakHour !== null && (
          <Text
            style={{
              color: tokens.isLight ? "#6d28d9" : "#ddd6fe",
              fontFamily: "Menlo",
              fontSize: 10,
            }}
          >
            peak {formatHour(peakHour)}
          </Text>
        )}
      </View>
      <View
        style={{
          backgroundColor: trackBg,
          borderColor: trackBorder,
          borderWidth: 1,
          borderRadius: 12,
          padding: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            gap: 2,
            height: 56,
          }}
        >
          {hourly.map((count, h) => {
            const isPeak = h === peakHour;
            const height =
              count > 0 ? Math.max(4, (count / max) * 56) : 2;
            const color =
              count === 0
                ? emptyBar
                : isPeak
                  ? "#7c3aed"
                  : tokens.isLight
                    ? "rgba(124,58,237,0.6)"
                    : "rgba(167,139,250,0.6)";
            return (
              <View
                key={h}
                style={{
                  flex: 1,
                  height,
                  backgroundColor: color,
                  borderRadius: 2,
                }}
              />
            );
          })}
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 8,
          }}
        >
          {["12am", "6am", "noon", "6pm", "11pm"].map((l) => (
            <Text
              key={l}
              style={{
                color: tokens.txtSubtle,
                fontFamily: "Menlo",
                fontSize: 9,
              }}
            >
              {l}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
