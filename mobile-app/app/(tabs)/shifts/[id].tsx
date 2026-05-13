import { Text, View, StyleSheet, ActivityIndicator, Pressable, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../components/Button";
import { theme } from "../../../lib/theme";
import { db } from "../../../lib/db";
import { useAuthGate } from "../../../lib/auth";
import { formatShiftDate, hoursBetween } from "../../../lib/time";
import { claimShift, dropShift } from "../../../lib/shifts";
import { ShiftStatus } from "../../../lib/constants";

type ViewState = "mine" | "open" | "taken";

export default function ShiftDetail() {
  const { id: shiftId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const gate = useAuthGate();
  const userId = gate.state === "signedIn" ? gate.user.id : null;

  const { isLoading, data } = db.useQuery({
    shifts: {
      $: { where: { id: shiftId } },
      facility: {},
      claimedBy: {},
    },
  });

  const shift = data?.shifts?.[0];

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={theme.colors.teal} size="large" />
      </View>
    );
  }

  if (!shift) {
    return (
      <SafeAreaView style={styles.notFoundScreen}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.colors.textLight} />
        <Text style={styles.notFound}>Shift not found.</Text>
        <Button variant="outline" onPress={() => router.back()}>Back</Button>
      </SafeAreaView>
    );
  }

  const claimedByMe = shift.claimedBy?.id === userId;
  const isOpen = shift.status === ShiftStatus.Open;
  const viewState: ViewState = claimedByMe ? "mine" : isOpen ? "open" : "taken";
  const hours = hoursBetween(shift.startTime, shift.endTime);
  const estimatedPayout = hours * shift.hourlyRate;

  async function claim() {
    if (!userId) return;
    try {
      await claimShift(shift!.id, userId);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert(
        "Could not claim shift",
        msg.includes("permission") || msg.includes("denied")
          ? "Another CNA just claimed this shift."
          : msg
      );
    }
  }

  async function drop() {
    if (!userId) return;
    Alert.alert(
      "Drop this shift?",
      "It will become available for other CNAs to claim.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Drop Shift",
          style: "destructive",
          onPress: async () => {
            try {
              await dropShift(shift!.id, userId!);
            } catch (e) {
              const msg = e instanceof Error ? e.message : String(e);
              Alert.alert("Could not drop shift", msg);
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView edges={["top"]} style={styles.heroSafe}>
        <LinearGradient
          colors={
            viewState === "taken"
              ? (["#1A2B3C", "#0A1628"] as unknown as readonly [string, string, ...string[]])
              : (theme.gradients.navy as unknown as readonly [string, string, ...string[]])
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.glow, styles.glowTopRight]} />

          <View style={styles.heroTopBar}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="chevron-back" size={22} color={theme.colors.white} />
            </Pressable>

            <StatusBadge state={viewState} />

            <View style={{ width: 36 }} />
          </View>

          <View style={styles.heroContent}>
            <Text style={styles.dateEyebrow}>{formatShiftDate(shift.date, "long")}</Text>
            <Text style={styles.facility}>{shift.facility?.name}</Text>
            {shift.facility?.addressLine ? (
              <View style={styles.addressRow}>
                <Ionicons name="location" size={13} color={theme.colors.sky} />
                <Text style={styles.address}>
                  {shift.facility.addressLine}
                  {shift.facility?.city ? `, ${shift.facility.city}` : ""}
                  {shift.facility?.state ? `, ${shift.facility.state}` : ""}
                </Text>
              </View>
            ) : null}
          </View>
        </LinearGradient>
      </SafeAreaView>

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: theme.spacing[12] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.payoutCard}>
          <LinearGradient
            colors={theme.gradients.teal as unknown as readonly [string, string, ...string[]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.payoutGrad}
          >
            <View style={styles.payoutSheen} />
            <Text style={styles.payoutLabel}>ESTIMATED PAYOUT</Text>
            <View style={styles.payoutAmountRow}>
              <Text style={styles.payoutCurrency}>$</Text>
              <Text style={styles.payoutAmount}>{estimatedPayout.toFixed(0)}</Text>
            </View>
            <View style={styles.payoutBreakdown}>
              <Text style={styles.payoutBreakdownText}>
                ${shift.hourlyRate}/hr · {hours} hrs
              </Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.detailGrid}>
          <DetailCell
            icon="calendar"
            label="Date"
            value={formatShiftDate(shift.date, "short")}
          />
          <DetailCell
            icon="time"
            label="Time"
            value={`${shift.startTime} – ${shift.endTime}`}
          />
          <DetailCell
            icon="hourglass"
            label="Duration"
            value={`${hours} hours`}
          />
          <DetailCell
            icon="trending-up"
            label="Hourly"
            value={`$${shift.hourlyRate}`}
          />
        </View>

        {shift.notes ? (
          <View style={styles.notes}>
            <View style={styles.notesHeader}>
              <Ionicons name="information-circle" size={16} color={theme.colors.teal} />
              <Text style={styles.notesLabel}>Notes from facility</Text>
            </View>
            <Text style={styles.notesText}>{shift.notes}</Text>
          </View>
        ) : null}

        {shift.facility?.contactName ? (
          <View style={styles.contactCard}>
            <View style={styles.contactAvatar}>
              <Ionicons name="person" size={18} color={theme.colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactLabel}>Facility Contact</Text>
              <Text style={styles.contactName}>{shift.facility.contactName}</Text>
              {shift.facility?.contactPhone ? (
                <Text style={styles.contactPhone}>{shift.facility.contactPhone}</Text>
              ) : null}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.ctaBar}>
        {viewState === "mine" ? (
          <View style={{ gap: 8 }}>
            <View style={styles.confirmBanner}>
              <Ionicons name="checkmark-circle" size={18} color={theme.colors.teal} />
              <Text style={styles.confirmText}>
                You're set. The facility has been notified.
              </Text>
            </View>
            <Pressable
              onPress={drop}
              style={({ pressed }) => [styles.dropBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.dropText}>Drop this shift</Text>
            </Pressable>
          </View>
        ) : viewState === "open" ? (
          <Button onPress={claim} icon="flash" iconTrailing="arrow-forward">
            Claim This Shift
          </Button>
        ) : (
          <View style={styles.takenBanner}>
            <Ionicons name="lock-closed" size={16} color={theme.colors.textMid} />
            <Text style={styles.takenBannerText}>
              This shift has been claimed by another CNA
            </Text>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

function StatusBadge({ state }: { state: ViewState }) {
  if (state === "mine") {
    return (
      <View style={[styles.statusPill, { backgroundColor: theme.colors.teal, borderColor: "transparent" }]}>
        <Ionicons name="checkmark" size={12} color={theme.colors.white} />
        <Text style={[styles.statusPillText, { color: theme.colors.white }]}>YOUR SHIFT</Text>
      </View>
    );
  }
  if (state === "open") {
    return (
      <View style={[styles.statusPill, { backgroundColor: "rgba(0,184,138,0.18)", borderColor: "rgba(0,184,138,0.3)" }]}>
        <View style={styles.statusDot} />
        <Text style={[styles.statusPillText, { color: theme.colors.tealLight }]}>LIVE</Text>
      </View>
    );
  }
  return (
    <View style={[styles.statusPill, { backgroundColor: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.12)" }]}>
      <Ionicons name="lock-closed" size={11} color={theme.colors.textLight} />
      <Text style={[styles.statusPillText, { color: theme.colors.gray300 }]}>TAKEN</Text>
    </View>
  );
}

function DetailCell({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailCell}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={14} color={theme.colors.teal} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.offWhite },
  loadingScreen: {
    flex: 1,
    backgroundColor: theme.colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundScreen: {
    flex: 1,
    backgroundColor: theme.colors.offWhite,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing[6],
    gap: theme.spacing[4],
  },
  notFound: { color: theme.colors.textMid, fontSize: 15 },
  heroSafe: { backgroundColor: theme.colors.navy },
  hero: {
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[2],
    paddingBottom: theme.spacing[8],
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.16,
  },
  glowTopRight: {
    backgroundColor: theme.colors.teal,
    top: -80,
    right: -60,
  },
  heroTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing[5],
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radii.full,
    borderWidth: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: theme.colors.tealLight,
  },
  statusPillText: {
    fontSize: 10,
    fontFamily: theme.fonts.bodyBold,
    letterSpacing: 1.3,
  },
  heroContent: { paddingTop: 4 },
  dateEyebrow: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.sky,
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  facility: {
    fontFamily: theme.fonts.heading,
    fontSize: 30,
    color: theme.colors.white,
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  address: {
    fontSize: 13.5,
    color: "rgba(255,255,255,0.7)",
    fontFamily: theme.fonts.bodyMedium,
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: theme.spacing[5],
    marginTop: -theme.spacing[5],
  },
  payoutCard: {
    borderRadius: theme.radii.xl,
    overflow: "hidden",
    marginBottom: theme.spacing[4],
    ...theme.shadow.teal,
  },
  payoutGrad: {
    paddingVertical: theme.spacing[6],
    paddingHorizontal: theme.spacing[5],
    alignItems: "center",
    overflow: "hidden",
  },
  payoutSheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  payoutLabel: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  payoutAmountRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  payoutCurrency: {
    fontFamily: theme.fonts.heading,
    fontSize: 28,
    color: theme.colors.white,
    marginTop: 8,
    marginRight: 2,
  },
  payoutAmount: {
    fontFamily: theme.fonts.heading,
    fontSize: 62,
    color: theme.colors.white,
    lineHeight: 64,
    letterSpacing: -2,
  },
  payoutBreakdown: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: theme.radii.full,
  },
  payoutBreakdownText: {
    fontSize: 12.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.white,
    letterSpacing: 0.3,
  },
  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing[3],
    marginBottom: theme.spacing[4],
  },
  detailCell: {
    width: "47.5%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.xs,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.tealPale,
    alignItems: "center",
    justifyContent: "center",
  },
  detailLabel: {
    fontSize: 11,
    color: theme.colors.textMid,
    fontFamily: theme.fonts.bodyMedium,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14.5,
    color: theme.colors.navy,
    fontFamily: theme.fonts.bodyBold,
  },
  notes: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[5],
    marginBottom: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.xs,
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  notesLabel: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.teal,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  notesText: {
    fontSize: 14.5,
    color: theme.colors.text,
    lineHeight: 22,
    fontFamily: theme.fonts.body,
  },
  contactCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[4],
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.xs,
  },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  contactLabel: {
    fontSize: 10.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.textMid,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  contactName: {
    fontSize: 15,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.navy,
  },
  contactPhone: {
    fontSize: 13,
    color: theme.colors.textMid,
    marginTop: 1,
  },
  ctaBar: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[4],
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSoft,
  },
  confirmBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.tealPale,
    borderColor: theme.colors.tealMuted,
    borderWidth: 1,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[4],
  },
  confirmText: {
    color: theme.colors.navy,
    fontSize: 13.5,
    fontFamily: theme.fonts.bodyMedium,
    lineHeight: 19,
    flex: 1,
  },
  dropBtn: { alignItems: "center", paddingVertical: 12 },
  dropText: { color: theme.colors.danger, fontSize: 13.5, fontFamily: theme.fonts.bodyBold },
  takenBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.radii.lg,
    padding: theme.spacing[4],
  },
  takenBannerText: {
    color: theme.colors.textMid,
    fontSize: 13.5,
    fontFamily: theme.fonts.bodyMedium,
  },
});
