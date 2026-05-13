import { Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../lib/theme";

type Props = { size?: number; tone?: "teal" | "navy" };

export function LogoMark({ size = 44, tone = "teal" }: Props) {
  const colors =
    tone === "navy" ? theme.gradients.navy : theme.gradients.teal;

  return (
    <View
      style={[
        styles.shell,
        {
          width: size,
          height: size,
          borderRadius: size * 0.28,
        },
        tone === "teal" ? theme.shadow.teal : theme.shadow.navy,
      ]}
    >
      <LinearGradient
        colors={colors as unknown as readonly [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { borderRadius: size * 0.28 }]}
      >
        <View
          style={[
            styles.sheen,
            {
              borderTopLeftRadius: size * 0.28,
              borderTopRightRadius: size * 0.28,
            },
          ]}
        />
        <Text style={[styles.text, { fontSize: size * 0.4 }]}>BV</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: "visible",
  },
  gradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  text: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bodyBold,
    letterSpacing: -0.6,
  },
});
