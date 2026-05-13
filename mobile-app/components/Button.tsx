import { ReactNode } from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../lib/theme";

type Variant = "primary" | "outline" | "ghost" | "white" | "navy";

type Props = {
  children: ReactNode;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  size?: "md" | "lg";
  icon?: keyof typeof Ionicons.glyphMap;
  iconTrailing?: keyof typeof Ionicons.glyphMap;
};

export function Button({
  children,
  onPress,
  variant = "primary",
  disabled,
  loading,
  fullWidth = true,
  style,
  size = "lg",
  icon,
  iconTrailing,
}: Props) {
  const isGradient = variant === "primary" || variant === "navy";

  const baseContainer = [
    styles.base,
    size === "lg" ? styles.lg : styles.md,
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    isGradient && styles.gradientShell,
    variant === "primary" && theme.shadow.teal,
    variant === "navy" && theme.shadow.navy,
    style,
  ];

  const textColor =
    variant === "primary" || variant === "navy"
      ? theme.colors.white
      : variant === "outline" || variant === "white"
      ? theme.colors.navy
      : theme.colors.textMid;

  const inner = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={size === "lg" ? 18 : 16} color={textColor} />}
          <Text
            style={[
              styles.text,
              size === "lg" ? styles.textLg : styles.textMd,
              { color: textColor },
            ]}
          >
            {children}
          </Text>
          {iconTrailing && (
            <Ionicons name={iconTrailing} size={size === "lg" ? 18 : 16} color={textColor} />
          )}
        </>
      )}
    </View>
  );

  if (isGradient) {
    const colors =
      variant === "primary" ? theme.gradients.teal : theme.gradients.navy;
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          ...baseContainer,
          pressed && !disabled && !loading ? styles.pressed : null,
        ]}
      >
        <LinearGradient
          colors={colors as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFillObject, { borderRadius: theme.radii.lg }]}
        />
        <View
          style={[
            styles.glossOverlay,
            { borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg },
          ]}
        />
        {inner}
      </Pressable>
    );
  }

  const flatBg =
    variant === "outline" || variant === "white"
      ? theme.colors.white
      : "transparent";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        ...baseContainer,
        {
          backgroundColor: flatBg,
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: theme.colors.border,
        },
        pressed && !disabled && !loading ? styles.pressed : null,
      ]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radii.lg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  gradientShell: {
    position: "relative",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing[2],
  },
  glossOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  md: { paddingVertical: 13, paddingHorizontal: 22 },
  lg: { paddingVertical: 17, paddingHorizontal: 32 },
  fullWidth: { width: "100%" },
  disabled: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.98 }] },
  text: { fontFamily: theme.fonts.bodyBold, letterSpacing: 0.15 },
  textMd: { fontSize: 14.5 },
  textLg: { fontSize: 16 },
});
