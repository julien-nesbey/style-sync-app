import React, { useEffect, useState, useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Switch,
  Text,
  View,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { useRouter, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { MotiView } from "moti";
import sc from "styled-components/native";

import { ClosetItem } from "@/components/ClosetItem";
import { WeatherHeader } from "@/components/WeatherHeader";
import { getWeatherRecommendation, processImage } from "@/services/api";
import { useAuth } from "@/services/auth-context";

type ClosetItemType = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  color_hex: string | null;
  color_name: string | null;
  last_worn: string;
  created_at: string;
};

type WeatherPayload = {
  city: string;
  condition: string;
  temperatureC: number;
  clothingWeight: "heavy_layers" | "mid_layers" | "light_layers";
};

const BACKEND_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.101:8000";

const AppShell = sc(SafeAreaView)`
  flex: 1;
  background-color: #0b1119;
`;

const ScreenContainer = sc.View`
  flex: 1;
`;

const HeroGradient = sc(LinearGradient)`
  border-radius: 20px;
  padding: 18px;
  margin-bottom: 14px;
`;

const ScreenTitle = sc.Text`
  color: #f6f9ff;
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 12px;
`;

const Subtitle = sc.Text`
  color: #b7c5db;
  font-size: 13px;
`;

const ToggleRow = sc.View`
  margin-top: 12px;
  margin-bottom: 18px;
  border-radius: 14px;
  padding: 12px;
  background-color: rgba(33, 42, 58, 0.7);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.12);
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const ToggleLabel = sc.Text`
  color: #e4ecfb;
  font-weight: 700;
  margin-bottom: 2px;
`;

const ToggleHint = sc.Text`
  color: #9aaceaa;
  font-size: 12px;
`;

const ErrorText = sc.Text`
  color: #ff8a8a;
  font-size: 13px;
  padding: 12px;
  border-radius: 8px;
  background-color: rgba(255, 138, 138, 0.1);
  margin-bottom: 12px;
`;

const ActionButtonsRow = sc.View`
  flex-direction: row;
  gap: 10px;
  margin-bottom: 18px;
  margin-top: 12px;
`;

const ActionButton = sc(Pressable)<{ variant?: "primary" | "secondary" }>`
  flex: 1;
  padding: 12px;
  border-radius: 10px;
  align-items: center;
  justify-content: center;
  background-color: ${(props: any) =>
    props.variant === "primary"
      ? "rgba(154, 197, 255, 0.2)"
      : "rgba(141, 211, 174, 0.15)"};
  border-width: 1px;
  border-color: ${(props: any) =>
    props.variant === "primary" ? "#9ac5ff" : "#8dd3ae"};
`;

const ActionButtonText = sc.Text<{ variant?: "primary" | "secondary" }>`
  color: ${(props: any) => (props.variant === "primary" ? "#9ac5ff" : "#8dd3ae")};
  font-size: 12px;
  font-weight: 600;
`;

const ListHeaderComponent = sc.View`
  padding: 0 16px;
  padding-bottom: 16px;
`;

const LoadingContainer = sc.View`
  padding: 24px;
  align-items: center;
  justify-content: center;
`;

const EmptyText = sc.Text`
  color: #b7c5db;
  font-size: 13px;
  text-align: center;
  padding: 24px;
`;

export default function ClosetScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [colorBlindMode, setColorBlindMode] = useState(false);
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [closetItems, setClosetItems] = useState<ClosetItemType[]>([]);

  // Load closet items when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadClosetItems();
      }
    }, [user]),
  );

  // Load weather only once when the user is available
  useEffect(() => {
    if (user) {
      loadWeatherAndLocation();
    }
  }, [user]);

  const loadClosetItems = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/closet/${user.id}/items`);
      if (response.ok) {
        const items = await response.json();
        setClosetItems(items);
      }
    } catch (error) {
      console.error("Failed to load closet items:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadWeatherAndLocation = async () => {
    try {
      setWeatherLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied. Using default location.");
        const fallbackWeather = await getWeatherRecommendation(48.8566, 2.3522);
        setWeather(fallbackWeather);
        setWeatherLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const recommendation = await getWeatherRecommendation(
        location.coords.latitude,
        location.coords.longitude,
      );

      setWeather(recommendation);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to load weather";
      setError(errorMsg);
      console.error("Weather loading error:", err);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleAddItemFromPhoto = async () => {
    if (!user) return;
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setUploadingImage(true);
        const imageData = await processImage(result.assets[0].base64);

        // Save to backend
        const response = await fetch(`${BACKEND_URL}/closet/${user.id}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `Item ${closetItems.length + 1}`,
            category: "Uncategorized",
            color_hex: imageData.dominant_colors[0]?.hex || "#CCCCCC",
            color_name: imageData.dominant_colors[0]?.name || "Unknown",
          }),
        });

        if (response.ok) {
          const newItem = await response.json();
          setClosetItems([newItem, ...closetItems]);
          Alert.alert(
            "Item Added!",
            `Dominant colors detected:\n${imageData.accessible_description}`,
          );
        }
      }
    } catch (err) {
      Alert.alert(
        "Error",
        "Failed to process image. Make sure backend is running.",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleOpenColorMatcher = () => {
    router.push("/color-matcher");
  };

  return (
    <AppShell>
      {loading && closetItems.length === 0 ? (
        <ScreenContainer>
          <LoadingContainer>
            <ActivityIndicator size="large" color="#9ac5ff" />
            <Text
              style={{
                color: "#d4e5f5",
                marginTop: 12,
                fontSize: 13,
                fontWeight: "500",
              }}
            >
              Getting weather forecast...
            </Text>
          </LoadingContainer>
        </ScreenContainer>
      ) : (
        <FlatList<ClosetItemType>
          data={closetItems}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={true}
          columnWrapperStyle={{
            justifyContent: "space-between",
            paddingHorizontal: 8,
          }}
          contentContainerStyle={{ paddingHorizontal: 0, paddingBottom: 36 }}
          ListHeaderComponent={() => (
            <ListHeaderComponent>
              <HeroGradient
                colors={["#223047", "#111927"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <ScreenTitle>Digital Closet</ScreenTitle>
                <Subtitle>
                  Smart, weather-aware styling. Your items are saved locally.
                </Subtitle>
              </HeroGradient>

              {error && <ErrorText>{error}</ErrorText>}

              {weather && (
                <WeatherHeader
                  city={weather.city}
                  condition={weather.condition}
                  temperatureC={weather.temperatureC}
                  clothingWeight={weather.clothingWeight}
                  isLoading={weatherLoading}
                  onRefresh={loadWeatherAndLocation}
                />
              )}

              <ToggleRow>
                <View>
                  <ToggleLabel>Color Blind Mode</ToggleLabel>
                  <ToggleHint>
                    Show color names instead of hex codes.
                  </ToggleHint>
                </View>
                <Switch
                  value={colorBlindMode}
                  onValueChange={setColorBlindMode}
                  thumbColor="#9ac5ff"
                />
              </ToggleRow>

              <ActionButtonsRow>
                <ActionButton
                  onPress={handleAddItemFromPhoto}
                  disabled={uploadingImage}
                  variant="primary"
                >
                  {uploadingImage ? (
                    <ActivityIndicator size="small" color="#9ac5ff" />
                  ) : (
                    <ActionButtonText variant="primary">
                      📸 Add Item
                    </ActionButtonText>
                  )}
                </ActionButton>
                <ActionButton
                  onPress={handleOpenColorMatcher}
                  variant="secondary"
                >
                  <ActionButtonText variant="secondary">
                    🎨 Match Colors
                  </ActionButtonText>
                </ActionButton>
              </ActionButtonsRow>
            </ListHeaderComponent>
          )}
          ListEmptyComponent={
            <EmptyText>
              No items yet. Tap &quot;📸 Add Item&quot; to start building your
              digital closet!
            </EmptyText>
          }
          renderItem={({ item, index }) => (
            <MotiView
              from={{ opacity: 0, translateY: 12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                delay: index * 50,
                type: "timing",
                duration: 300,
              }}
              style={{ width: "48%" }}
            >
              <ClosetItem
                item={{
                  id: item.id,
                  name: item.name,
                  category: item.category,
                  imageUri: "",
                  colorHex: item.color_hex || "#CCCCCC",
                  colorName: item.color_name || "Unknown",
                  lastWornLabel: new Date(item.last_worn).toLocaleDateString(),
                }}
                index={index}
                colorBlindMode={colorBlindMode}
                onPress={(item) => {
                  Alert.alert(
                    item.name,
                    `${item.category}\n${item.colorName}\nLast worn: ${item.lastWornLabel}`,
                  );
                }}
              />
            </MotiView>
          )}
        />
      )}
    </AppShell>
  );
}
