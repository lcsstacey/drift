import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Flame, Layers, MessageSquareQuote, X } from "lucide-react-native";
import { useItems } from "@/lib/itemsStore";
import { useTheme } from "@/lib/themeStore";
import { computeStats } from "@/lib/stats";
import { categoryStyle } from "@/lib/category";
import { StatCard } from "./StatCard";
import { HourlyChart } from "./HourlyChart";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function ProfilePanel({ visible, onClose }: Props) {
  const { tokens } = useTheme();
  const { items } = useItems();
  const stats = computeStats(items);

  const panelBg = tokens.isLight
    ? "rgba(255,255,255,0.97)"
    : "rgba(15,10,20,0.97)";
  const panelBorder = tokens.isLight
    ? "#d6d3d1"
    : "rgba(255,255,255,0.15)";
  const closeBg = tokens.isLight
    ? "#f5f5f4"
    : "rgba(255,255,255,0.1)";

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.75)",
          justifyContent: "center",
          alignItems: "center",
          padding: 16,
        }}
      >
        <Pressable
          // Stops the outer onPress from closing when tapping inside the panel.
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: panelBg,
            borderColor: panelBorder,
            borderWidth: 1,
            borderRadius: 24,
            width: "100%",
            maxWidth: 440,
            maxHeight: "85%",
          }}
        >
          <ScrollView
            contentContainerStyle={{ padding: 24 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <View>
                <Text
                  style={{
                    color: tokens.txtSubtle,
                    fontFamily: "Menlo",
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 2,
                    marginBottom: 4,
                  }}
                >
                  your drift
                </Text>
                <Text
                  style={{
                    color: tokens.txt,
                    fontFamily: "Georgia",
                    fontStyle: "italic",
                    fontSize: 24,
                  }}
                >
                  a record
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: closeBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={16} color={tokens.txtSubtle} />
              </Pressable>
            </View>

            {stats.total === 0 ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <Text
                  style={{
                    color: tokens.txtMuted,
                    fontFamily: "Georgia",
                    fontStyle: "italic",
                    fontSize: 18,
                    marginBottom: 4,
                  }}
                >
                  Nothing yet.
                </Text>
                <Text
                  style={{
                    color: tokens.txtSubtle,
                    fontSize: 12,
                    fontWeight: "300",
                  }}
                >
                  Save something and come back.
                </Text>
              </View>
            ) : (
              <>
                {/* Hero total */}
                <View style={{ alignItems: "center", marginBottom: 24 }}>
                  <Text
                    style={{
                      color: tokens.txt,
                      fontFamily: "Georgia",
                      fontWeight: "300",
                      fontSize: 56,
                      lineHeight: 60,
                    }}
                  >
                    {stats.total}
                  </Text>
                  <Text
                    style={{
                      color: tokens.txtSubtle,
                      fontFamily: "Menlo",
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 2,
                      marginTop: 6,
                    }}
                  >
                    total kept
                  </Text>
                </View>

                {/* Three stat cards */}
                <View
                  style={{ flexDirection: "row", gap: 8, marginBottom: 24 }}
                >
                  <StatCard label="this week" value={stats.week} />
                  <StatCard
                    label="streak"
                    value={stats.streak}
                    suffix="d"
                    icon={
                      stats.streak >= 3 ? (
                        <Flame
                          size={12}
                          color={tokens.isLight ? "#f59e0b" : "#fcd34d"}
                          style={{ marginRight: 2 }}
                        />
                      ) : null
                    }
                  />
                  <StatCard label="watched" value={`${stats.watchedPct}%`} />
                </View>

                {/* Hourly chart */}
                <View style={{ marginBottom: 24 }}>
                  <HourlyChart
                    hourly={stats.hourly}
                    peakHour={stats.peakHour}
                  />
                </View>

                {/* Top categories */}
                {stats.topCats.length > 0 && (
                  <View style={{ marginBottom: 24 }}>
                    <Text
                      style={{
                        color: tokens.txtSubtle,
                        fontFamily: "Menlo",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: 2,
                        marginBottom: 12,
                      }}
                    >
                      most kept
                    </Text>
                    <View style={{ gap: 6 }}>
                      {stats.topCats.map(([cat, count]) => {
                        const cs = categoryStyle(cat, tokens.isLight);
                        const pct = Math.round((count / stats.total) * 100);
                        return (
                          <View
                            key={cat}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 10,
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
                                fontWeight: "300",
                                fontSize: 14,
                              }}
                            >
                              {cat}
                            </Text>
                            <View
                              style={{
                                flex: 1,
                                height: 1,
                                backgroundColor: tokens.divider,
                                marginHorizontal: 4,
                              }}
                            />
                            <Text
                              style={{
                                color: tokens.txtMuted,
                                fontFamily: "Menlo",
                                fontSize: 12,
                              }}
                            >
                              {count}
                            </Text>
                            <Text
                              style={{
                                color: tokens.txtSubtle,
                                fontFamily: "Menlo",
                                fontSize: 10,
                                width: 32,
                                textAlign: "right",
                              }}
                            >
                              {pct}%
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Footer summary */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingTop: 20,
                    borderTopWidth: 1,
                    borderColor: tokens.divider,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      flex: 1,
                    }}
                  >
                    <Layers size={12} color={tokens.txtSubtle} />
                    <Text
                      style={{
                        color: tokens.txtMuted,
                        fontFamily: "Menlo",
                        fontSize: 11,
                      }}
                    >
                      {stats.totalCategories} categor
                      {stats.totalCategories === 1 ? "y" : "ies"}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      flex: 1,
                    }}
                  >
                    <MessageSquareQuote
                      size={12}
                      color={tokens.txtSubtle}
                    />
                    <Text
                      style={{
                        color: tokens.txtMuted,
                        fontFamily: "Menlo",
                        fontSize: 11,
                      }}
                    >
                      {stats.thoughts} thought
                      {stats.thoughts === 1 ? "" : "s"} · {stats.links} link
                      {stats.links === 1 ? "" : "s"}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
