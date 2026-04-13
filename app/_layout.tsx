import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { AuthProvider, useAuth } from "@/services/auth-context";
import { ActivityIndicator, View } from "react-native";
import { useEffect } from "react";

export const unstable_settings = {
  anchor: "(tabs)",
};

const styleSyncDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: "#9ac5ff",
    background: "#0b1119",
    card: "#0f1623",
    text: "#f3f8ff",
    border: "#202a39",
    notification: "#8dd3ae",
  },
};

function RootLayoutContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      // If the user is unauthenticated, redirect to the login screen.
      router.replace("/login");
    } else if (segments[0] === "login") {
      // If the user is authenticated and on the login screen, redirect to home.
      router.replace("/");
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0b1119",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#9ac5ff" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="color-matcher"
        options={{
          presentation: "modal",
          title: "Color Matcher",
          headerTintColor: "#9ac5ff",
        }}
      />
      <Stack.Screen
        name="modal"
        options={{
          presentation: "modal",
          title: "Modal",
          headerTintColor: "#9ac5ff",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={styleSyncDarkTheme}>
        <RootLayoutContent />
        <StatusBar style="light" />
      </ThemeProvider>
    </AuthProvider>
  );
}
