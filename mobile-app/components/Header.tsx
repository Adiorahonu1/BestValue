import { Text, View, StyleSheet, type ViewStyle } from "react-native";
import { theme } from "../lib/theme";

type Props = {
  greeting?: string;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  style?: ViewStyle;
};

export function Header({ greeting, title, subtitle, trailing, style }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={{ flex: 1 }}>
        {greeting ? <Text style={styles.greeting}>{greeting}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[5],
    flexDirection: "row",
    alignItems: "flex-start",
  },
  greeting: {
    fontSize: 11.5,
    fontFamily: theme.fonts.bodyBold,
    color: theme.colors.teal,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontFamily: theme.fonts.heading,
    color: theme.colors.navy,
    lineHeight: 36,
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 14.5,
    color: theme.colors.textMid,
    marginTop: 6,
    lineHeight: 21,
    fontFamily: theme.fonts.body,
  },
  trailing: {
    marginLeft: theme.spacing[3],
    paddingTop: theme.spacing[2],
  },
});
