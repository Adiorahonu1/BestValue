import { Pressable, Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../lib/theme";
import { hoursBetween } from "../lib/time";

type Props = {
  facilityName: string;
  startTime: string;
  endTime: string;
  date: string;
  hourlyRate: number;
  city?: string;
  taken?: boolean;
  mine?: boolean;
  onPress?: () => void;
  onClaim?: () => void;
};

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "TODAY";
  if (diff === 1) return "TOMORROW";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }).toUpperCase();
}

function isNight(start: string) {
  const h = parseInt(start.split(":")[0], 10);
  return h >= 18 || h < 6;
}

export function ShiftCard({
  facilityName,
  startTime,
  endTime,
  date,
  hourlyRate,
  city,
  taken,
  mine,
  onPress,
  onClaim,
}: Props) {
  const hours = hoursBetween(startTime, endTime);
  const estimatedTotal = Math.round(hours * hourlyRate);
  const night = isNight(startTime);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        taken && !mine && styles.cardTaken,
        mine && styles.cardMine,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.accentBar, mine && styles.accentBarMine, taken && !mine && styles.accentBarTaken]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.dateEyebrow, taken && !mine && styles.mutedText]}>
              {formatDate(date)}
            </Text>
            <Text
              style={[styles.facility, taken && !mine && styles.mutedHeading]}
              numberOfLines={2}
            >
              {facilityName}
            </Text>
          </View>

          {mine ? (
            <View style={styles.minePill}>
              <Ionicons name="checkmark" size={11} color={theme.colors.white} />
              <Text style={styles.minePillText}>YOURS</Text>
            </View>
          ) : taken ? (
            <View style={styles.takenPill}>
              <Ionicons name="lock-closed" size={10} color={theme.colors.textLight} />
              <Text style={styles.takenPillText}>TAKEN</Text>
            </View>
          ) : (
            <View style={styles.liveDot}>
              <View style={styles.liveDotInner} />
              <Text style={styles.liveDotText}>OPEN</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Ionicons
              name={night ? "moon" : "sunny"}
              size={13}
              color={taken && !mine ? theme.colors.textLight : theme.colors.navy}
            />
            <Text style={[styles.metaText, taken && !mine && styles.mutedText]}>
              {startTime} – {endTime}
            </Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons
              name="time-outline"
              size={13}
              color={taken && !mine ? theme.colors.textLight : theme.colors.navy}
            />
            <Text style={[styles.metaText, taken && !mine && styles.mutedText]}>
              {hours}h
            </Text>
          </View>
          {city ? (
            <View style={styles.metaChip}>
              <Ionicons
                name="location-outline"
                size={13}
                color={taken && !mine ? theme.colors.textLight : theme.colors.navy}
              />
              <Text style={[styles.metaText, taken && !mine && styles.mutedText]}>
                {city}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.payRow}>
          <View style={styles.payBlock}>
            <Text style={[styles.rateNumber, taken && !mine && styles.mutedHeading]}>
              ${hourlyRate}
              <Text style={[styles.rateUnit, taken && !mine && styles.mutedText]}>/hr</Text>
            </Text>
            <Text style={[styles.payTotal, taken && !mine && styles.mutedText]}>
              ≈ ${estimatedTotal} total
            </Text>
          </View>

          {!taken && onClaim ? (
            <Pressable
              onPress={onClaim}
              style={({ pressed }) => [
                styles.claimBtn,
                pressed && { opacity: 0.92, transform: [{ scale: 0.97 }] },
              ]}
            >
              <LinearGradient
                colors={theme.gradients.teal as unknown as readonly [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.claimGrad}
              >
                <Text style={styles.claimText}>Claim</Text>
                <Ionicons name="arrow-forward" size={16} color={theme.colors.white} />
              </LinearGradient>
            </Pressable>
          ) : mine ? (
            <View style={styles.mineCta}>
              <Ionicons name="calendar" size={14} color={theme.colors.teal} />
              <Text style={styles.mineCtaText}>View details</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.xl,
    marginBottom: theme.spacing[3],
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.sm,
  },
  cardPressed: {
    transform: [{ scale: 0.995 }],
  },
  cardMine: {
    borderColor: theme.colors.tealMuted,
    backgroundColor: "#FBFFFD",
  },
  cardTaken: {
    backgroundColor: theme.colors.gray50,
    borderColor: theme.colors.gray200,
  },
  accentBar: {
    width: 4,
    backgroundColor: theme.colors.teal,
  },
  accentBarMine: { backgroundColor: theme.colors.teal },
  accentBarTaken: { backgroundColor: theme.colors.gray300 },
  body: {
    flex: 1,
    padding: theme.spacing[5],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: theme.spacing[4],
  },
  dateEyebrow: {
    fontSize: 10.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.teal,
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  facility: {
    fontSize: 19,
    fontFamily: theme.fonts.heading,
    color: theme.colors.navy,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  liveDot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: theme.radii.full,
    backgroundColor: theme.colors.tealPale,
    borderWidth: 1,
    borderColor: theme.colors.tealMuted,
  },
  liveDotInner: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: theme.colors.teal,
  },
  liveDotText: {
    fontSize: 9.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.tealDark,
    letterSpacing: 1.2,
  },
  minePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: theme.radii.full,
    backgroundColor: theme.colors.teal,
  },
  minePillText: {
    fontSize: 9.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.white,
    letterSpacing: 1.2,
  },
  takenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: theme.radii.full,
    backgroundColor: theme.colors.gray100,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
  },
  takenPillText: {
    fontSize: 9.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.textLight,
    letterSpacing: 1.2,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: theme.spacing[4],
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: theme.colors.gray50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radii.full,
  },
  metaText: {
    fontSize: 12.5,
    color: theme.colors.text,
    fontFamily: theme.fonts.bodyMedium,
  },
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  payBlock: { flex: 1 },
  rateNumber: {
    fontFamily: theme.fonts.heading,
    fontSize: 30,
    color: theme.colors.teal,
    lineHeight: 32,
    letterSpacing: -0.8,
  },
  rateUnit: {
    fontSize: 14,
    fontFamily: theme.fonts.bodyMedium,
    color: theme.colors.teal,
    letterSpacing: 0,
  },
  payTotal: {
    fontSize: 12,
    color: theme.colors.textMid,
    fontFamily: theme.fonts.bodyMedium,
    marginTop: 2,
  },
  claimBtn: {
    borderRadius: theme.radii.full,
    overflow: "hidden",
    ...theme.shadow.teal,
  },
  claimGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  claimText: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 14,
    letterSpacing: 0.3,
  },
  mineCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mineCtaText: {
    color: theme.colors.teal,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.2,
  },
  mutedText: { color: theme.colors.textLight },
  mutedHeading: { color: theme.colors.textLight },
});
