import { useState } from "react";
import {
  Text,
  View,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Button } from "../components/Button";
import { LogoMark } from "../components/LogoMark";
import { theme } from "../lib/theme";
import { sendCode, verifyCode } from "../lib/auth";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);

  async function handleSendCode() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes("@")) {
      Alert.alert("Invalid email", "Please enter the email you applied with.");
      return;
    }
    try {
      setBusy(true);
      await sendCode(trimmed);
      setStage("code");
    } catch (e) {
      Alert.alert("Could not send code", e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify() {
    if (code.length < 6) {
      Alert.alert("Invalid code", "Enter the 6 digit code from your email.");
      return;
    }
    try {
      setBusy(true);
      await verifyCode(email.trim().toLowerCase(), code.trim());
      router.replace("/");
    } catch (e) {
      Alert.alert("Verification failed", e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={theme.gradients.navy as unknown as readonly [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={[styles.glow, styles.glowTopRight]} pointerEvents="none" />
      <View style={[styles.glow, styles.glowBottomLeft]} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brand}>
              <LogoMark size={64} />
              <Text style={styles.brandName}>Best Value</Text>
              <Text style={styles.brandSub}>Healthcare Services</Text>
            </View>

            <View style={styles.cardShell}>
              <View style={styles.card}>
                {stage === "email" ? (
                  <>
                    <View style={styles.cardIcon}>
                      <Ionicons name="mail-open" size={20} color={theme.colors.teal} />
                    </View>
                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.sub}>
                      Enter the email you applied with. We'll send a secure one time code.
                    </Text>

                    <Text style={styles.label}>EMAIL ADDRESS</Text>
                    <View style={styles.inputWrap}>
                      <Ionicons
                        name="mail-outline"
                        size={16}
                        color={theme.colors.textLight}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="you@example.com"
                        placeholderTextColor={theme.colors.textLight}
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        editable={!busy}
                      />
                    </View>

                    <Button
                      onPress={handleSendCode}
                      loading={busy}
                      icon="send"
                      style={{ marginTop: theme.spacing[5] }}
                    >
                      Send My Code
                    </Button>
                  </>
                ) : (
                  <>
                    <View style={styles.cardIcon}>
                      <Ionicons name="shield-checkmark" size={20} color={theme.colors.teal} />
                    </View>
                    <Text style={styles.title}>Check your email</Text>
                    <Text style={styles.sub}>
                      We sent a 6 digit code to{" "}
                      <Text style={styles.subBold}>{email}</Text>. It may take a minute to arrive.
                    </Text>

                    <Text style={styles.label}>ONE TIME CODE</Text>
                    <TextInput
                      style={styles.codeInput}
                      placeholder="000000"
                      placeholderTextColor={theme.colors.gray300}
                      value={code}
                      onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
                      keyboardType="number-pad"
                      maxLength={6}
                      editable={!busy}
                      autoFocus
                    />

                    <Button
                      onPress={handleVerify}
                      loading={busy}
                      icon="lock-open"
                      style={{ marginTop: theme.spacing[5] }}
                    >
                      Verify &amp; Sign In
                    </Button>

                    <TouchableOpacity
                      onPress={() => {
                        setCode("");
                        setStage("email");
                      }}
                      style={styles.linkBtn}
                      disabled={busy}
                    >
                      <Ionicons name="arrow-back" size={13} color={theme.colors.teal} />
                      <Text style={styles.linkText}>Use a different email</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>

            <View style={styles.footer}>
              <Ionicons name="lock-closed" size={11} color="rgba(255,255,255,0.4)" />
              <Text style={styles.footerText}>
                Secured by InstantDB · Approved CNAs only
              </Text>
            </View>

            <Text style={styles.footnote}>
              New here? Apply at <Text style={styles.footnoteAccent}>bestvaluehealthcare.com</Text>
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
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
    opacity: 0.2,
  },
  glowTopRight: {
    backgroundColor: theme.colors.teal,
    top: -150,
    right: -80,
  },
  glowBottomLeft: {
    backgroundColor: theme.colors.gold,
    bottom: -150,
    left: -100,
    opacity: 0.12,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[6],
  },
  brand: {
    alignItems: "center",
    paddingTop: theme.spacing[10],
    paddingBottom: theme.spacing[7],
  },
  brandName: {
    fontFamily: theme.fonts.heading,
    fontSize: 30,
    color: theme.colors.white,
    marginTop: theme.spacing[3],
    letterSpacing: -0.5,
  },
  brandSub: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 12,
    color: theme.colors.sky,
    marginTop: 4,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  cardShell: {
    borderRadius: theme.radii.xxl,
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.xl,
    padding: theme.spacing[6],
    ...theme.shadow.lg,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.tealPale,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing[4],
  },
  title: {
    fontFamily: theme.fonts.heading,
    fontSize: 28,
    color: theme.colors.navy,
    lineHeight: 32,
    letterSpacing: -0.4,
    marginBottom: theme.spacing[2],
  },
  sub: {
    fontFamily: theme.fonts.body,
    fontSize: 14.5,
    color: theme.colors.textMid,
    lineHeight: 21,
    marginBottom: theme.spacing[5],
  },
  subBold: { fontFamily: theme.fonts.bodyBold, color: theme.colors.navy },
  label: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 10.5,
    color: theme.colors.textMid,
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.cream,
    paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.colors.text,
    fontFamily: theme.fonts.bodyMedium,
  },
  codeInput: {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.cream,
    paddingVertical: 18,
    textAlign: "center",
    fontSize: 28,
    letterSpacing: 12,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.navy,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    marginTop: theme.spacing[3],
    paddingVertical: 8,
  },
  linkText: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 13.5,
    color: theme.colors.teal,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: theme.spacing[6],
  },
  footerText: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11.5,
    fontFamily: theme.fonts.bodyMedium,
    letterSpacing: 0.3,
  },
  footnote: {
    textAlign: "center",
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    marginTop: theme.spacing[3],
    fontFamily: theme.fonts.body,
  },
  footnoteAccent: {
    color: theme.colors.sky,
    fontFamily: theme.fonts.bodyBold,
  },
});
