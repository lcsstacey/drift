import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Moon, Pin, Search, Star, Sun } from "lucide-react-native";
import { useTheme } from "@/lib/themeStore";
import { useItems } from "@/lib/itemsStore";
import { Item } from "@/lib/items";
import { categoryStyle } from "@/lib/category";
import { CaptureForm } from "@/components/drift/CaptureForm";
import { ItemCard } from "@/components/drift/ItemCard";
import { EmptyState } from "@/components/drift/EmptyState";
import { LoadingSkeleton } from "@/components/drift/LoadingSkeleton";
import { ProfilePanel } from "@/components/shared/ProfilePanel";

type Filter = "inbox" | "pinned" | "watched" | "archive";

export default function Drift() {
  const { tokens, mode, cycleMode } = useTheme();
  const {
    items,
    loading,
    refresh,
    toggleWatched,
    toggleArchived,
    togglePinned,
    deleteItem,
  } = useItems();

  const [filter, setFilter] = useState<Filter>("inbox");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Drift only shows links + thoughts. Intentions and reflections live on
  // the today page and would be noise here.
  const driftItems = useMemo(
    () => items.filter((i) => i.type === "link" || i.type === "thought"),
    [items]
  );

  const counts = useMemo(() => {
    const dayMs = Date.now() - 24 * 60 * 60 * 1000;
    return {
      inbox: driftItems.filter((i) => !i.watched && !i.archived).length,
      pinned: driftItems.filter((i) => i.pinned && !i.archived).length,
      watched: driftItems.filter((i) => i.watched && !i.archived).length,
      archive: driftItems.filter((i) => i.archived).length,
      tonight: driftItems.filter((i) => i.createdAt > dayMs && !i.archived)
        .length,
    };
  }, [driftItems]);

  const filtered = useMemo(() => {
    let list = driftItems;
    if (filter === "inbox") list = list.filter((i) => !i.watched && !i.archived);
    else if (filter === "pinned")
      list = list.filter((i) => i.pinned && !i.archived);
    else if (filter === "watched")
      list = list.filter((i) => i.watched && !i.archived);
    else list = list.filter((i) => i.archived);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          (i.title ?? "").toLowerCase().includes(q) ||
          i.sparkNote.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          (i.keyTakeaway ?? "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [driftItems, filter, search]);

  // Pinned items take a top section that ignores category — they're the
  // user's "stop here, this matters" set. Non-pinned items still group
  // by category. When the user has selected the dedicated "Pinned" filter,
  // we group by category like normal (since the whole list is pinned —
  // hoisting them all into one mega-group would be redundant).
  const grouped = useMemo(() => {
    const map = new Map<string, Item[]>();

    if (filter === "pinned") {
      for (const item of filtered) {
        const arr = map.get(item.category) ?? [];
        arr.push(item);
        map.set(item.category, arr);
      }
      return Array.from(map.entries()).sort(
        ([, a], [, b]) => b[0].createdAt - a[0].createdAt
      );
    }

    const pinned = filtered.filter((i) => i.pinned);
    const unpinned = filtered.filter((i) => !i.pinned);
    for (const item of unpinned) {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    }
    const groups: Array<[string, Item[]]> = [];
    if (pinned.length > 0) {
      groups.push(["Pinned", pinned]);
    }
    groups.push(
      ...Array.from(map.entries()).sort(
        ([, a], [, b]) => b[0].createdAt - a[0].createdAt
      )
    );
    return groups;
  }, [filtered, filter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const ModeIcon = mode === "light" ? Sun : Moon;
  const modeButtonBg =
    mode === "light"
      ? "#fef3c7"
      : mode === "twilight"
        ? "rgba(139,92,246,0.2)"
        : "rgba(245,158,11,0.2)";
  const modeButtonBorder =
    mode === "light"
      ? "#fde68a"
      : mode === "twilight"
        ? "rgba(167,139,250,0.4)"
        : "rgba(251,191,36,0.4)";
  const modeIconColor =
    mode === "light" ? "#b45309" : mode === "twilight" ? "#ddd6fe" : "#fde68a";

  const subtitle =
    counts.tonight > 0
      ? `${counts.tonight} from the last day · ${driftItems.length} total`
      : driftItems.length > 0
        ? `${driftItems.length} item${driftItems.length === 1 ? "" : "s"} kept`
        : "a quiet library for finds";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 32,
          paddingBottom: 120,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tokens.txtSubtle}
          />
        }
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <Star
                size={14}
                color={tokens.isLight ? "#f59e0b" : "#fcd34d"}
                fill={tokens.isLight ? "#f59e0b" : "#fcd34d"}
              />
              <Text
                style={{
                  color: tokens.txt,
                  fontFamily: "Georgia",
                  fontStyle: "italic",
                  fontSize: 36,
                  fontWeight: "300",
                }}
              >
                drift
              </Text>
            </View>
            <Text
              style={{
                color: tokens.txtSubtle,
                fontFamily: "Menlo",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={cycleMode}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: modeButtonBg,
                borderColor: modeButtonBorder,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ModeIcon size={16} color={modeIconColor} />
            </Pressable>
            <Pressable
              onPress={() => setShowProfile(true)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: tokens.isLight
                  ? "rgba(196,181,253,0.4)"
                  : "rgba(167,139,250,0.4)",
                borderColor: tokens.isLight
                  ? "rgba(167,139,250,0.5)"
                  : "rgba(196,181,253,0.4)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Star
                size={14}
                color={tokens.isLight ? "#6d28d9" : "#fff"}
                fill={tokens.isLight ? "#6d28d9" : "#fff"}
              />
            </Pressable>
          </View>
        </View>

        {/* Capture box */}
        <CaptureForm />

        {/* Filter pills */}
        <View
          style={{
            flexDirection: "row",
            gap: 4,
            backgroundColor: tokens.glassBg,
            borderColor: tokens.glassBorder,
            borderWidth: 1,
            borderRadius: 999,
            padding: 4,
            marginBottom: 12,
          }}
        >
          {(
            [
              { id: "inbox" as const, label: "Inbox", count: counts.inbox },
              {
                id: "pinned" as const,
                label: "Pinned",
                count: counts.pinned,
                showIcon: true,
              },
              { id: "watched" as const, label: "Watched", count: counts.watched },
              { id: "archive" as const, label: "Archive", count: counts.archive },
            ]
          ).map((t) => {
            const active = filter === t.id;
            const isPinned = "showIcon" in t;
            return (
              <Pressable
                key={t.id}
                onPress={() => setFilter(t.id)}
                style={{
                  flex: 1,
                  paddingVertical: 6,
                  borderRadius: 999,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 4,
                  backgroundColor: active ? "#7c3aed" : "transparent",
                }}
              >
                {isPinned && (
                  <Pin
                    size={11}
                    color={active ? "#fff" : tokens.txtSubtle}
                    fill={active ? "#fff" : "none"}
                  />
                )}
                <Text
                  style={{
                    color: active ? "#fff" : tokens.txtSubtle,
                    fontSize: 12,
                    fontWeight: active ? "500" : "300",
                  }}
                >
                  {t.label}
                </Text>
                {t.count > 0 && (
                  <Text
                    style={{
                      color: active ? "rgba(255,255,255,0.7)" : tokens.txtFaint,
                      fontFamily: "Menlo",
                      fontSize: 10,
                    }}
                  >
                    {t.count}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Search */}
        <View
          style={{
            position: "relative",
            marginBottom: 20,
          }}
        >
          <Search
            size={14}
            color={tokens.txtSubtle}
            style={{ position: "absolute", left: 14, top: 11, zIndex: 1 }}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="search by anything..."
            placeholderTextColor={tokens.txtFaint}
            style={{
              backgroundColor: tokens.glassBg,
              borderColor: tokens.glassBorder,
              borderWidth: 1,
              borderRadius: 999,
              paddingLeft: 36,
              paddingRight: 16,
              paddingVertical: 8,
              color: tokens.txt,
              fontSize: 14,
            }}
          />
        </View>

        {/* Items list */}
        {loading && driftItems.length === 0 ? (
          <LoadingSkeleton />
        ) : grouped.length === 0 ? (
          <EmptyState
            filter={filter}
            hasItems={driftItems.length > 0}
            search={search}
          />
        ) : (
          <View style={{ gap: 28 }}>
            {grouped.map(([category, list]) => {
              const isPinnedSection = category === "Pinned";
              const cs = categoryStyle(category, tokens.isLight);
              const dot = isPinnedSection
                ? tokens.isLight
                  ? "#f59e0b"
                  : "#fcd34d"
                : cs.dot;
              const tint = isPinnedSection
                ? tokens.isLight
                  ? "#b45309"
                  : "#fde68a"
                : cs.tint;
              return (
                <View key={category}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 10,
                      paddingLeft: 4,
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: dot,
                      }}
                    />
                    <Text
                      style={{
                        color: tint,
                        fontFamily: "Menlo",
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: 2,
                      }}
                    >
                      {category}
                    </Text>
                    <Text
                      style={{
                        color: tokens.txtVeryFaint,
                        fontFamily: "Menlo",
                        fontSize: 10,
                      }}
                    >
                      {list.length}
                    </Text>
                    <View
                      style={{
                        flex: 1,
                        height: 1,
                        backgroundColor: tokens.divider,
                        marginLeft: 8,
                      }}
                    />
                  </View>
                  <View style={{ gap: 10 }}>
                    {list.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onWatched={() => toggleWatched(item.id)}
                        onArchived={() => toggleArchived(item.id)}
                        onPinned={() => togglePinned(item.id)}
                        onDelete={() => deleteItem(item.id)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Text
          style={{
            color: tokens.txtVeryFaint,
            fontFamily: "Menlo",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 3,
            textAlign: "center",
            paddingTop: 32,
          }}
        >
          drift · for the things you find at 1am
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
      <ProfilePanel
        visible={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </SafeAreaView>
  );
}
