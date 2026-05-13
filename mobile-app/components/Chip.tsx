import { Text, StyleSheet, Pressable, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../lib/theme";

type Props = {
  label: string;
  count?: number;
  active?: boolean;
  onPress?: () => void;
};

export function Chip({ label, count, active, onPress }: Props) {
  if (active) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
        <LinearGradient
          colors={theme.gradients.navy as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.pill, styles.pillActive]}
        >
          <Text style={styles.textActive}>{label}</Text>
          {typeof count === "number" && (
            <View style={styles.countActive}>
              <Text style={styles.countActiveText}>{count}</Text>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.text}>{label}</Text>
      {typeof count === "number" && (
        <View style={styles.count}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radii.full,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pillActive: {
    borderColor: "transparent",
    ...theme.shadow.navy,
  },
  text: {
    fontSize: 13,
    fontFamily: theme.fonts.bodyMedium,
    color: theme.colors.textMid,
    letterSpacing: 0.15,
  },
  textActive: {
    fontSize: 13,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.white,
    letterSpacing: 0.2,
  },
  count: {
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.radii.full,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontSize: 10.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.textMid,
  },
  countActive: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: theme.radii.full,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  countActiveText: {
    fontSize: 10.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.white,
  },
});
