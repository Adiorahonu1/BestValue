import { useCallback, useMemo, useState } from "react";
import {
  Text,
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  type ListRenderItem,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShiftCard } from "../../components/ShiftCard";
import { Chip } from "../../components/Chip";
import { SectionTitle } from "../../components/SectionTitle";
import { theme } from "../../lib/theme";
import { db } from "../../lib/db";
import { useAuthGate } from "../../lib/auth";
import { greetingForNow, todayIso, isoNDaysAhead, hoursBetween } from "../../lib/time";
import { claimShift } from "../../lib/shifts";
import { ShiftStatus } from "../../lib/constants";

type Filter = "all" | "today" | "week" | "nearby";

const FILTER_LABELS: Record<Filter, string> = {
  all: "All",
  today: "Today",
  week: "This Week",
  nearby: "Nearby",
};
const FILTERS: Filter[] = ["all", "today", "week", "nearby"];

export default function Shifts() {
  const router = useRouter();
  const gate = useAuthGate();
  const [filter, setFilter] = useState<Filter>("all");

  const profile = gate.state === "signedIn" ? gate.profile : null;
  const userId = gate.state === "signedIn" ? gate.user.id : null;

  const { isLoading, data, error } = db.useQuery({
    shifts: {
      $: {
        where: { status: ShiftStatus.Open },
        order: { date: "asc" },
      },
      facility: {},
      claimedBy: {},
    },
  });

  const shifts = data?.shifts ?? [];

  const stats = useMemo(() => {
    const today = todayIso();
    const weekEnd = isoNDaysAhead(7);
    const topRate = shifts.reduce((max, s) => Math.max(max, s.hourlyRate), 0);
    const thisWeek = shifts.filter((s) => s.date >= today && s.date <= weekEnd).length;
    const potentialTotal = shifts.reduce(
      (sum, s) => sum + hoursBetween(s.startTime, s.endTime) * s.hourlyRate,
      0
    );
    return {
      open: shifts.length,
      topRate,
      thisWeek,
      potential: Math.round(potentialTotal),
    };
  }, [shifts]);

  const counts = useMemo(() => {
    const today = todayIso();
    const weekEnd = isoNDaysAhead(7);
    return {
      all: shifts.length,
      today: shifts.filter((s) => s.date === today).length,
      week: shifts.filter((s) => s.date >= today && s.date <= weekEnd).length,
      nearby: profile?.city
        ? shifts.filter((s) => s.facility?.city === profile.city).length
        : 0,
    };
  }, [shifts, profile?.city]);

  const filtered = useMemo(() => {
    const today = todayIso();
    const weekEnd = isoNDaysAhead(7);
    return shifts.filter((s) => {
      if (filter === "today") return s.date === today;
      if (filter === "week") return s.date >= today && s.date <= weekEnd;
      if (filter === "nearby" && profile?.city) return s.facility?.city === profile.city;
      return true;
    });
  }, [shifts, filter, profile?.city]);

  const handleClaim = useCallback(
    async (shiftId: string) => {
      if (!userId) return;
      try {
        await claimShift(shiftId, userId);
        router.push(`/(tabs)/shifts/${shiftId}`);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        Alert.alert(
          "Could not claim shift",
          msg.includes("permission") || msg.includes("denied")
            ? "Another CNA just claimed this shift."
            : msg
        );
      }
    },
    [userId, router]
  );

  const renderItem: ListRenderItem<(typeof shifts)[number]> = useCallback(
    ({ item }) => {
      const claimedByMe = item.claimedBy?.id === userId;
      const taken = item.status !== ShiftStatus.Open;
      return (
        <ShiftCard
          facilityName={item.facility?.name ?? "Facility"}
          startTime={item.startTime}
          endTime={item.endTime}
          date={item.date}
          hourlyRate={item.hourlyRate}
          city={item.facility?.city}
          taken={taken}
          mine={claimedByMe}
          onPress={() => router.push(`/(tabs)/shifts/${item.id}`)}
          onClaim={taken ? undefined : () => handleClaim(item.id)}
        />
      );
    },
    [userId, router, handleClaim]
  );

  const firstName = profile?.firstName ?? "";

  return (
    <View style={styles.root}>
      <SafeAreaView edges={["top"]} style={styles.heroSafe}>
        <LinearGradient
          colors={theme.gradients.navy as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroPattern} pointerEvents="none">
            <View style={[styles.glow, styles.glowTopRight]} />
            <View style={[styles.glow, styles.glowBottomLeft]} />
          </View>

          <View style={styles.heroContent}>
            <Text style={styles.greeting}>
              {greetingForNow().toUpperCase()}{firstName ? `, ${firstName.toUpperCase()}` : ""}
            </Text>
            <Text style={styles.heroTitle}>
              Pick up your{"\n"}next <Text style={styles.heroTitleAccent}>shift</Text>.
            </Text>

            <View style={styles.statsCard}>
              <Stat
                icon="flash"
                value={String(stats.open)}
                label="Open Now"
                iconBg={theme.colors.tealPale}
                iconColor={theme.colors.teal}
              />
              <View style={styles.statDivider} />
              <Stat
                icon="trending-up"
                value={`$${stats.topRate}`}
                label="Top Rate"
                iconBg="rgba(201,168,76,0.18)"
                iconColor={theme.colors.gold}
              />
              <View style={styles.statDivider} />
              <Stat
                icon="cash"
                value={`$${stats.potential}`}
                label="Available"
                iconBg={theme.colors.tealPale}
                iconColor={theme.colors.teal}
              />
            </View>
          </View>
        </LinearGradient>
      </SafeAreaView>

      <View style={styles.body}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScroll}
        >
          {FILTERS.map((f) => (
            <Chip
              key={f}
              label={FILTER_LABELS[f]}
              count={counts[f]}
              active={filter === f}
              onPress={() => setFilter(f)}
            />
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: theme.spacing[5] }}>
          <SectionTitle
            eyebrow="Live feed"
            title={
              filtered.length > 0
                ? `${filtered.length} ${filtered.length === 1 ? "shift" : "shifts"} available`
                : "Available shifts"
            }
            trailing={filtered.length > 0 ? "Pull to refresh" : undefined}
          />
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={theme.colors.teal} />
          </View>
        ) : error ? (
          <View style={styles.center}>
            <View style={styles.emptyIcon}>
              <Ionicons name="alert-circle" size={32} color={theme.colors.danger} />
            </View>
            <Text style={styles.errorText}>{error.message}</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.center}>
            <View style={styles.emptyIcon}>
              <Ionicons name="cafe-outline" size={32} color={theme.colors.teal} />
            </View>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptyText}>
              No open shifts match this filter. We'll notify you the moment a new shift drops.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            extraData={userId}
            renderItem={renderItem}
          />
        )}
      </View>
    </View>
  );
}

function Stat({
  icon,
  value,
  label,
  iconBg,
  iconColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={14} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.offWhite },
  heroSafe: { backgroundColor: theme.colors.navy },
  hero: {
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[8],
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  heroPattern: {
    ...StyleSheet.absoluteFillObject,
  },
  glow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.18,
  },
  glowTopRight: {
    backgroundColor: theme.colors.teal,
    top: -80,
    right: -60,
  },
  glowBottomLeft: {
    backgroundColor: theme.colors.gold,
    bottom: -100,
    left: -80,
    opacity: 0.1,
  },
  heroContent: {
    position: "relative",
  },
  greeting: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.sky,
    letterSpacing: 2,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 34,
    fontFamily: theme.fonts.heading,
    color: theme.colors.white,
    lineHeight: 38,
    letterSpacing: -0.8,
    marginBottom: theme.spacing[6],
  },
  heroTitleAccent: {
    color: theme.colors.sky,
    fontStyle: "italic",
  },
  statsCard: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: theme.radii.xl,
    padding: theme.spacing[4],
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  stat: { flex: 1, alignItems: "flex-start" },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: {
    fontFamily: theme.fonts.heading,
    fontSize: 22,
    color: theme.colors.white,
    lineHeight: 24,
    letterSpacing: -0.4,
  },
  statLabel: {
    fontSize: 10.5,
    color: "rgba(255,255,255,0.6)",
    fontFamily: theme.fonts.bodyMedium,
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: theme.spacing[3],
  },
  body: { flex: 1, paddingTop: theme.spacing[5] },
  filtersScroll: {
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[1],
    gap: 8,
  },
  listContent: {
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[10],
  },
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
  errorText: {
    color: theme.colors.danger,
    textAlign: "center",
    fontSize: 14,
  },
});
