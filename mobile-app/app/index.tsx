import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useAuthGate } from "../lib/auth";
import { ProfileStatus } from "../lib/constants";
import { theme } from "../lib/theme";

export default function Index() {
  const gate = useAuthGate();

  if (gate.state === "loading") {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.offWhite, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={theme.colors.teal} size="large" />
      </View>
    );
  }

  if (gate.state === "signedOut") return <Redirect href="/login" />;
  if (gate.state === "noProfile") return <Redirect href="/pending" />;
  if (gate.state === "signedIn") {
    return gate.status === ProfileStatus.Approved ? (
      <Redirect href="/(tabs)/shifts" />
    ) : (
      <Redirect href="/pending" />
    );
  }
  return <Redirect href="/login" />;
}
