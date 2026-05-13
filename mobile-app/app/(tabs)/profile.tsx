import { type ReactNode, useMemo } from "react";
import { Text, View, StyleSheet, ScrollView, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { theme } from "../../lib/theme";
import { db } from "../../lib/db";
import { signOut, useAuthGate } from "../../lib/auth";
import { computeShiftTotals } from "../../lib/shifts";
import { DocumentType, ShiftStatus, type DocumentTypeValue } from "../../lib/constants";

type DocSlot = { key: DocumentTypeValue; label: string; icon: keyof typeof Ionicons.glyphMap };
const DOCS: DocSlot[] = [
  { key: DocumentType.Resume, label: "Resume", icon: "document-text" },
  { key: DocumentType.CnaCert, label: "CNA Certification", icon: "ribbon" },
  { key: DocumentType.DriversLicense, label: "Driver's License", icon: "card" },
  { key: DocumentType.Ssn, label: "Social Security Card", icon: "shield-checkmark" },
  { key: DocumentType.Bls, label: "BLS Certification", icon: "heart" },
  { key: DocumentType.Tb, label: "TB Test Result", icon: "medkit" },
  { key: DocumentType.Physical, label: "Annual Physical", icon: "fitness" },
];

export default function Profile() {
  const router = useRouter();
  const gate = useAuthGate();

  const profile = gate.state === "signedIn" ? gate.profile : null;
  const userId = gate.state === "signedIn" ? gate.user.id : null;
  const email = gate.state === "signedIn" ? gate.user.email : "";

  const { data } = db.useQuery(
    userId
      ? {
          documents: { $: { where: { "owner.id": userId } } },
          shifts: { $: { where: { "claimedBy.id": userId, status: ShiftStatus.Completed } } },
        }
      : null
  );

  const docs = data?.documents ?? [];
  const completedShifts = data?.shifts ?? [];

  const totals = useMemo(() => computeShiftTotals(completedShifts), [completedShifts]);
  const docsByType = useMemo(() => {
    const map = new Map<string, boolean>();
    docs.forEach((d) => map.set(d.type, true));
    return map;
  }, [docs]);

  const docsOnFile = DOCS.filter((d) => docsByType.has(d.key)).length;

  const initials = (profile?.firstName?.[0] ?? "") + (profile?.lastName?.[0] ?? "");

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  return (
    <View style={styles.root}>
      <SafeAreaView edges={["top"]} style={styles.heroSafe}>
        <LinearGradient
          colors={theme.gradients.navy as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.glow, styles.glowTopRight]} />
          <View style={[styles.glow, styles.glowBottomLeft]} />

          <View style={styles.heroInner}>
            <View style={styles.avatarRing}>
              <LinearGradient
                colors={theme.gradients.teal as unknown as readonly [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>{initials.toUpperCase() || "BV"}</Text>
              </LinearGradient>
            </View>

            <Text style={styles.name}>
              {profile ? `${profile.firstName} ${profile.lastName}` : "CNA"}
            </Text>

            <View style={styles.verifiedRow}>
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={11} color={theme.colors.teal} />
                <Text style={styles.verifiedText}>Verified CNA</Text>
              </View>
              {profile?.certState ? (
                <View style={styles.stateBadge}>
                  <Ionicons name="location" size={10} color={theme.colors.sky} />
                  <Text style={styles.stateText}>{profile.certState}</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.email}>{email}</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: theme.spacing[10] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsCard}>
          <Stat icon="briefcase" value={String(completedShifts.length)} label="Shifts" tone="navy" />
          <View style={styles.statDivider} />
          <Stat icon="time" value={`${totals.totalHours.toFixed(0)}`} label="Hours" tone="teal" />
          <View style={styles.statDivider} />
          <Stat icon="cash" value={`$${Math.round(totals.totalEarned)}`} label="Earned" tone="gold" />
        </View>

        <Section
          eyebrow="Compliance"
          title="Documents"
          trailing={`${docsOnFile}/${DOCS.length} on file`}
        >
          {DOCS.map((d) => {
            const uploaded = docsByType.has(d.key);
            return (
              <View key={d.key} style={styles.docRow}>
                <View
                  style={[
                    styles.docIcon,
                    uploaded ? styles.docIconOn : styles.docIconOff,
                  ]}
                >
                  <Ionicons
                    name={d.icon}
                    size={15}
                    color={uploaded ? theme.colors.teal : theme.colors.gray400}
                  />
                </View>
                <Text style={[styles.docLabel, !uploaded && { color: theme.colors.textMid }]}>
                  {d.label}
                </Text>
                {uploaded ? (
                  <View style={styles.docOnFile}>
                    <Ionicons name="checkmark-circle" size={14} color={theme.colors.teal} />
                    <Text style={styles.docOnFileText}>On file</Text>
                  </View>
                ) : (
                  <View style={styles.docMissing}>
                    <Text style={styles.docMissingText}>Missing</Text>
                  </View>
                )}
              </View>
            );
          })}
        </Section>

        <Section eyebrow="Account" title="Personal Info">
          <InfoRow icon="call" label="Phone" value={profile?.phone} />
          <InfoRow icon="location" label="City" value={profile?.city} />
          <InfoRow icon="trending-up" label="Experience" value={profile?.yearsExperience ? `${profile.yearsExperience} yrs` : undefined} />
          <InfoRow icon="hourglass" label="Hours / week" value={profile?.hoursAvailable} />
        </Section>

        <Pressable
          onPress={handleSignOut}
          style={({ pressed }) => [styles.signOut, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="log-out-outline" size={18} color={theme.colors.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.footnote}>Best Value Healthcare Services · v1.0</Text>
      </ScrollView>
    </View>
  );
}

function Stat({
  icon,
  value,
  label,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  tone: "navy" | "teal" | "gold";
}) {
  const accent =
    tone === "teal" ? theme.colors.teal : tone === "gold" ? theme.colors.gold : theme.colors.navy;
  const wash =
    tone === "teal"
      ? theme.colors.tealPale
      : tone === "gold"
      ? "rgba(201,168,76,0.14)"
      : theme.colors.gray50;

  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: wash }]}>
        <Ionicons name={icon} size={14} color={accent} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Section({
  eyebrow,
  title,
  trailing,
  children,
}: {
  eyebrow: string;
  title: string;
  trailing?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionEyebrow}>{eyebrow}</Text>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        {trailing ? <Text style={styles.sectionTrailing}>{trailing}</Text> : null}
      </View>
      <View style={styles.sectionInner}>{children}</View>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={14} color={theme.colors.textMid} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.offWhite },
  heroSafe: { backgroundColor: theme.colors.navy },
  hero: {
    paddingTop: theme.spacing[4],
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
    top: -120,
    right: -60,
  },
  glowBottomLeft: {
    backgroundColor: theme.colors.gold,
    bottom: -120,
    left: -80,
    opacity: 0.1,
  },
  heroInner: {
    alignItems: "center",
    paddingHorizontal: theme.spacing[5],
  },
  avatarRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    padding: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    marginBottom: theme.spacing[4],
  },
  avatar: {
    flex: 1,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 32,
    letterSpacing: -0.8,
  },
  name: {
    fontFamily: theme.fonts.heading,
    fontSize: 26,
    color: theme.colors.white,
    letterSpacing: -0.4,
    marginBottom: theme.spacing[3],
  },
  verifiedRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0, 184, 138, 0.18)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radii.full,
    borderWidth: 1,
    borderColor: "rgba(0, 184, 138, 0.3)",
  },
  verifiedText: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.tealLight,
    letterSpacing: 0.4,
  },
  stateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radii.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  stateText: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.sky,
    letterSpacing: 0.4,
  },
  email: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 13,
    fontFamily: theme.fonts.bodyMedium,
  },
  body: {
    flex: 1,
    paddingHorizontal: theme.spacing[5],
    marginTop: -theme.spacing[6],
  },
  statsCard: {
    flexDirection: "row",
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.xl,
    padding: theme.spacing[5],
    marginBottom: theme.spacing[5],
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.md,
  },
  stat: { flex: 1, alignItems: "flex-start" },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: theme.radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: {
    fontFamily: theme.fonts.heading,
    fontSize: 22,
    color: theme.colors.navy,
    lineHeight: 26,
    letterSpacing: -0.4,
  },
  statLabel: {
    fontSize: 10.5,
    color: theme.colors.textMid,
    fontFamily: theme.fonts.bodyMedium,
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.borderSoft,
    marginHorizontal: theme.spacing[3],
  },
  section: { marginBottom: theme.spacing[5] },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: theme.spacing[3],
  },
  sectionEyebrow: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.teal,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 19,
    fontFamily: theme.fonts.heading,
    color: theme.colors.navy,
    letterSpacing: -0.3,
    lineHeight: 23,
  },
  sectionTrailing: {
    fontSize: 12,
    color: theme.colors.textMid,
    fontFamily: theme.fonts.bodyBold,
  },
  sectionInner: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.xl,
    paddingHorizontal: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.xs,
  },
  docRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSoft,
  },
  docIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  docIconOn: { backgroundColor: theme.colors.tealPale },
  docIconOff: { backgroundColor: theme.colors.gray50 },
  docLabel: {
    flex: 1,
    fontSize: 14.5,
    color: theme.colors.text,
    fontFamily: theme.fonts.bodyMedium,
  },
  docOnFile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  docOnFileText: {
    fontSize: 12,
    color: theme.colors.teal,
    fontFamily: theme.fonts.bodyBold,
  },
  docMissing: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.radii.sm,
  },
  docMissingText: {
    fontSize: 11,
    color: theme.colors.textLight,
    fontFamily: theme.fonts.bodyBold,
    letterSpacing: 0.3,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSoft,
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: theme.colors.gray50,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoLabel: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.textMid,
    fontFamily: theme.fonts.bodyMedium,
  },
  infoValue: {
    fontSize: 14,
    color: theme.colors.navy,
    fontFamily: theme.fonts.bodyBold,
  },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderSoft,
    ...theme.shadow.xs,
  },
  signOutText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 14.5,
    letterSpacing: 0.2,
  },
  footnote: {
    textAlign: "center",
    fontSize: 11,
    color: theme.colors.textLight,
    fontFamily: theme.fonts.bodyMedium,
    marginTop: theme.spacing[5],
    letterSpacing: 0.4,
  },
});
