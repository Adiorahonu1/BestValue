import { useEffect, useRef } from "react";
import { Text, View, StyleSheet, Animated, Easing, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { theme } from "../lib/theme";
import { signOut, useAuthGate } from "../lib/auth";
import { ProfileStatus } from "../lib/constants";

type Step = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  caption: string;
  state: "done" | "active" | "pending";
};

export default function Pending() {
  const router = useRouter();
  const gate = useAuthGate();

  const isRejected = gate.state === "signedIn" && gate.status === ProfileStatus.Rejected;

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const steps: Step[] = [
    {
      icon: "checkmark-circle",
      title: "Application received",
      caption: "We've got your documents",
      state: "done",
    },
    {
      icon: isRejected ? "close-circle" : "shield-checkmark",
      title: isRejected ? "Compliance review" : "Verifying credentials",
      caption: isRejected
        ? "Reach out to discuss next steps"
        : "Our compliance team is reviewing your CNA license",
      state: isRejected ? "pending" : "active",
    },
    {
      icon: "rocket",
      title: "Start picking up shifts",
      caption: "You'll get an email the moment you're approved",
      state: "pending",
    },
  ];

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={theme.gradients.navy as unknown as readonly [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={[styles.glow, styles.glowTop]} pointerEvents="none" />
      <View style={[styles.glow, styles.glowBottom]} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={styles.content}>
          <View style={styles.iconWrap}>
            {!isRejected && (
              <Animated.View
                style={[
                  styles.pulse,
                  {
                    transform: [{ scale: pulseScale }],
                    opacity: pulseOpacity,
                  },
                ]}
              />
            )}
            <LinearGradient
              colors={
                isRejected
                  ? (["#E5484D", "#B83B3F"] as unknown as readonly [string, string, ...string[]])
                  : (theme.gradients.teal as unknown as readonly [string, string, ...string[]])
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconCircle}
            >
              <View style={styles.iconSheen} />
              <Ionicons
                name={isRejected ? "alert-circle" : "hourglass"}
                size={36}
                color={theme.colors.white}
              />
            </LinearGradient>
          </View>

          <Text style={styles.title}>
            {isRejected ? "Application not approved" : "You're almost in"}
          </Text>

          <Text style={styles.body}>
            {isRejected
              ? "Reach out to our compliance team if you'd like to discuss next steps."
              : "Our compliance team is reviewing your application. You'll get an email within 2 business days."}
          </Text>

          <View style={styles.timeline}>
            {steps.map((step, i) => (
              <View key={i} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.stepDot,
                      step.state === "done" && styles.stepDotDone,
                      step.state === "active" && styles.stepDotActive,
                      step.state === "pending" && styles.stepDotPending,
                    ]}
                  >
                    <Ionicons
                      name={step.icon}
                      size={16}
                      color={
                        step.state === "pending" ? theme.colors.textLight : theme.colors.white
                      }
                    />
                  </View>
                  {i < steps.length - 1 && (
                    <View
                      style={[
                        styles.stepLine,
                        step.state === "done" && styles.stepLineDone,
                      ]}
                    />
                  )}
                </View>
                <View style={styles.stepBody}>
                  <Text
                    style={[
                      styles.stepTitle,
                      step.state === "pending" && styles.stepTitlePending,
                    ]}
                  >
                    {step.title}
                  </Text>
                  <Text style={styles.stepCaption}>{step.caption}</Text>
                </View>
                {step.state === "active" && (
                  <View style={styles.liveTag}>
                    <View style={styles.liveTagDot} />
                    <Text style={styles.liveTagText}>NOW</Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          <Pressable
            onPress={handleSignOut}
            style={({ pressed }) => [styles.signOut, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="log-out-outline" size={16} color="rgba(255,255,255,0.7)" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.navy },
  glow: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.18,
  },
  glowTop: {
    backgroundColor: theme.colors.teal,
    top: -150,
    right: -80,
  },
  glowBottom: {
    backgroundColor: theme.colors.gold,
    bottom: -150,
    left: -100,
    opacity: 0.1,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing[6],
    paddingTop: theme.spacing[10],
  },
  iconWrap: {
    alignSelf: "center",
    marginBottom: theme.spacing[6],
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  pulse: {
    position: "absolute",
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.colors.teal,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...theme.shadow.teal,
  },
  iconSheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  title: {
    fontFamily: theme.fonts.heading,
    fontSize: 30,
    color: theme.colors.white,
    textAlign: "center",
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: theme.spacing[3],
  },
  body: {
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: theme.spacing[2],
    marginBottom: theme.spacing[8],
    fontFamily: theme.fonts.body,
  },
  timeline: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: theme.radii.xl,
    padding: theme.spacing[5],
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    flex: 1,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingBottom: theme.spacing[4],
  },
  timelineLeft: {
    width: 32,
    alignItems: "center",
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotDone: {
    backgroundColor: theme.colors.teal,
  },
  stepDotActive: {
    backgroundColor: theme.colors.teal,
    ...theme.shadow.tealStrong,
  },
  stepDotPending: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  stepLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginTop: 2,
  },
  stepLineDone: { backgroundColor: theme.colors.teal },
  stepBody: {
    flex: 1,
    paddingLeft: theme.spacing[3],
    paddingTop: 5,
  },
  stepTitle: {
    fontSize: 15,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.white,
    marginBottom: 3,
    letterSpacing: -0.1,
  },
  stepTitlePending: {
    color: "rgba(255,255,255,0.6)",
  },
  stepCaption: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    fontFamily: theme.fonts.body,
    lineHeight: 18,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radii.full,
    backgroundColor: "rgba(0, 184, 138, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(0, 184, 138, 0.4)",
    marginTop: 8,
  },
  liveTagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.tealLight,
  },
  liveTagText: {
    fontSize: 9.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.tealLight,
    letterSpacing: 1.2,
  },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: theme.spacing[4],
    marginTop: theme.spacing[5],
  },
  signOutText: {
    color: "rgba(255,255,255,0.7)",
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 14,
  },
});
