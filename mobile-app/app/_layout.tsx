import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, ActivityIndicator } from "react-native";
import { useFonts as usePlayfair, PlayfairDisplay_700Bold } from "@expo-google-fonts/playfair-display";
import {
  useFonts as useDMSans,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { theme } from "../lib/theme";
import { AuthProvider } from "../lib/auth";

function LoadingScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.offWhite,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ActivityIndicator color={theme.colors.teal} size="large" />
    </View>
  );
}

export default function RootLayout() {
  const [playfairLoaded] = usePlayfair({ PlayfairDisplay_700Bold });
  const [dmSansLoaded] = useDMSans({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  if (!playfairLoaded || !dmSansLoaded) return <LoadingScreen />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.offWhite },
          }}
        />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
