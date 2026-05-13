import { Text, View, StyleSheet } from "react-native";
import { theme } from "../lib/theme";

type Props = {
  eyebrow?: string;
  title: string;
  trailing?: string;
};

export function SectionTitle({ eyebrow, title, trailing }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {trailing ? <Text style={styles.trailing}>{trailing}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: theme.spacing[3],
    marginTop: theme.spacing[2],
  },
  eyebrow: {
    fontSize: 11,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.teal,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    fontSize: 19,
    fontFamily: theme.fonts.heading,
    color: theme.colors.navy,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  trailing: {
    fontSize: 12.5,
    color: theme.colors.textLight,
    fontFamily: theme.fonts.bodyMedium,
  },
});
