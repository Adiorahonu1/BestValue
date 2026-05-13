import { Tabs } from "expo-router";
import { Text, View, StyleSheet, Pressable, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../../lib/theme";

type IconName = keyof typeof Ionicons.glyphMap;

type TabConfig = {
  name: string;
  label: string;
  icon: IconName;
  iconActive: IconName;
};

const TABS: TabConfig[] = [
  { name: "shifts", label: "Shifts", icon: "flash-outline", iconActive: "flash" },
  { name: "my-shifts", label: "My Shifts", icon: "calendar-outline", iconActive: "calendar" },
  { name: "profile", label: "Profile", icon: "person-outline", iconActive: "person" },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => {
        const { state, navigation } = props;
        return (
          <SafeAreaView edges={["bottom"]} style={styles.safeWrap}>
            <View style={styles.bar}>
              {TABS.map((tab, idx) => {
                const focused = state.index === idx;
                return (
                  <Pressable
                    key={tab.name}
                    onPress={() => navigation.navigate(tab.name)}
                    style={({ pressed }) => [styles.tabBtn, pressed && { opacity: 0.7 }]}
                  >
                    {focused ? (
                      <LinearGradient
                        colors={theme.gradients.teal as unknown as readonly [string, string, ...string[]]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.activePill}
                      >
                        <Ionicons
                          name={tab.iconActive}
                          size={18}
                          color={theme.colors.white}
                        />
                        <Text style={styles.activeLabel}>{tab.label}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.inactiveWrap}>
                        <Ionicons
                          name={tab.icon}
                          size={22}
                          color={theme.colors.textLight}
                        />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </SafeAreaView>
        );
      }}
    >
      <Tabs.Screen name="shifts" />
      <Tabs.Screen name="my-shifts" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  safeWrap: {
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSoft,
    ...Platform.select({
      ios: {
        shadowColor: "#0A1628",
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.06,
        shadowRadius: 24,
      },
      android: { elevation: 16 },
    }),
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    minHeight: 64,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: theme.radii.full,
    ...theme.shadow.teal,
  },
  activeLabel: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.3,
  },
});
