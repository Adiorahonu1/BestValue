import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import {
  Text,
  View,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Animated,
  type ListRenderItem,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { ShiftCard } from "../../components/ShiftCard";
import { theme } from "../../lib/theme";
import { db } from "../../lib/db";
import { useAuthGate } from "../../lib/auth";
import { todayIso } from "../../lib/time";
import { computeShiftTotals } from "../../lib/shifts";
import { ShiftStatus } from "../../lib/constants";

type Tab = "upcoming" | "history";

export default function MyShifts() {
  const router = useRouter();
  const gate = useAuthGate();
  const [tab, setTab] = useState<Tab>("upcoming");

  const userId = gate.state === "signedIn" ? gate.user.id : null;

  const { isLoading, data } = db.useQuery(
    userId
      ? {
          shifts: {
            $: {
              where: { "claimedBy.id": userId },
              order: { date: "asc" },
            },
            facility: {},
          },
        }
      : null
  );

  const shifts = data?.shifts ?? [];

  const { upcoming, history } = useMemo(() => {
    const today = todayIso();
    return {
      upcoming: shifts.filter((s) => s.date >= today && s.status !== ShiftStatus.Completed),
      history: shifts.filter((s) => s.date < today || s.status === ShiftStatus.Completed),
    };
  }, [shifts]);

  const totals = useMemo(() => computeShiftTotals(history), [history]);
  const upcomingTotals = useMemo(() => computeShiftTotals(upcoming), [upcoming]);

  const list = tab === "upcoming" ? upcoming : history;

  const indicator = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(indicator, {
      toValue: tab === "upcoming" ? 0 : 1,
      useNativeDriver: true,
      ...theme.motion.spring,
    }).start();
  }, [tab, indicator]);

  const renderItem: ListRenderItem<(typeof shifts)[number]> = useCallback(
    ({ item }) => (
      <ShiftCard
        facilityName={item.facility?.name ?? "Facility"}
        startTime={item.startTime}
        endTime={item.endTime}
        date={item.date}
        hourlyRate={item.hourlyRate}
        city={item.facility?.city}
        taken
        mine
        onPress={() => router.push(`/(tabs)/shifts/${item.id}`)}
      />
    ),
    [router]
  );

  return (
    <Screen background={theme.colors.offWhite}>
      <Header
        title="My Shifts"
        subtitle="Every shift you've claimed, in one place"
      />

      <View style={styles.summaryRow}>
        <SummaryTile
          icon="calendar"
          label="Upcoming"
          value={`${upcoming.length}`}
          sublabel={`≈ $${Math.round(upcomingTotals.totalEarned)}`}
          tone="teal"
        />
        <SummaryTile
          icon="trophy"
          label="Completed"
          value={`${history.length}`}
          sublabel={`${totals.totalHours.toFixed(0)} hrs`}
          tone="gold"
        />
      </View>

      <View style={styles.segmentWrap}>
        <Animated.View
          style={[
            styles.segmentIndicator,
            {
              transform: [
                {
                  translateX: indicator.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 100],
                  }) as unknown as number,
                },
              ],
            },
          ]}
        />
        <Pressable onPress={() => setTab("upcoming")} style={styles.segmentBtn}>
          <Text style={[styles.segmentText, tab === "upcoming" && styles.segmentTextActive]}>
            Upcoming
          </Text>
          {upcoming.length > 0 && (
            <View style={[styles.segmentDot, tab === "upcoming" && styles.segmentDotActive]} />
          )}
        </Pressable>
        <Pressable onPress={() => setTab("history")} style={styles.segmentBtn}>
          <Text style={[styles.segmentText, tab === "history" && styles.segmentTextActive]}>
            History
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.teal} />
        </View>
      ) : list.length === 0 ? (
        <View style={styles.center}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name={tab === "upcoming" ? "rocket-outline" : "ribbon-outline"}
              size={32}
              color={theme.colors.teal}
            />
          </View>
          <Text style={styles.emptyTitle}>
            {tab === "upcoming" ? "Your schedule is clear" : "No history yet"}
          </Text>
          <Text style={styles.emptyText}>
            {tab === "upcoming"
              ? "Head to the Shifts tab to claim your first one. New shifts drop daily."
              : "Completed shifts will show up here after your shift date passes."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: theme.spacing[10], paddingTop: theme.spacing[2] }}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

function SummaryTile({
  icon,
  label,
  value,
  sublabel,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  sublabel: string;
  tone: "teal" | "gold";
}) {
  const accent = tone === "teal" ? theme.colors.teal : theme.colors.gold;
  const wash = tone === "teal" ? theme.colors.tealPale : "rgba(201,168,76,0.14)";
  return (
    <View style={styles.summaryTile}>
      <View style={[styles.summaryIcon, { backgroundColor: wash }]}>
        <Ionicons name={icon} size={16} color={accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
      </View>
      <Text style={styles.summarySub}>{sublabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: "row",
    gap: theme.spacing[3],
    marginBottom: theme.spacing[5],
  },
  summaryTile: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    ...theme.shadow.xs,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyMedium,
    color: theme.colors.textMid,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  summaryValue: {
    fontSize: 22,
    fontFamily: theme.fonts.heading,
    color: theme.colors.navy,
    lineHeight: 26,
    letterSpacing: -0.4,
  },
  summarySub: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.textLight,
  },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.radii.full,
    padding: 5,
    marginBottom: theme.spacing[4],
    width: 220,
    position: "relative",
  },
  segmentIndicator: {
    position: "absolute",
    top: 5,
    left: 5,
    width: 100,
    height: 36,
    borderRadius: theme.radii.full,
    backgroundColor: theme.colors.white,
    ...theme.shadow.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  segmentText: {
    fontSize: 13.5,
    fontFamily: theme.fonts.bodyMedium,
    color: theme.colors.textMid,
  },
  segmentTextActive: {
    color: theme.colors.navy,
    fontFamily: theme.fonts.bodyBold,
  },
  segmentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.gray300,
  },
  segmentDotActive: { backgroundColor: theme.colors.teal },
  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[10],
    paddingHorizontal: theme.spacing[6],
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.tealPale,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing[4],
  },
  emptyTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 22,
    color: theme.colors.navy,
    marginBottom: theme.spacing[2],
    letterSpacing: -0.3,
  },
  emptyText: {
    color: theme.colors.textMid,
    textAlign: "center",
    lineHeight: 21,
    fontSize: 14,
  },
});
