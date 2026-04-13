import React from "react";
import { Pressable, View } from "react-native";
import { MotiView } from "moti";
import sc from "styled-components/native";
import { Ionicons } from "@expo/vector-icons";

type WeatherHeaderProps = {
  city: string;
  condition: string;
  temperatureC: number;
  clothingWeight: "heavy_layers" | "mid_layers" | "light_layers";
  isLoading?: boolean;
  onRefresh?: () => void;
};

const Shell = sc(MotiView)`
  border-radius: 22px;
  padding: 18px;
  background-color: rgba(36, 48, 66, 0.6);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.14);
  overflow: hidden;
`;

const HeaderRow = sc.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
`;

const City = sc.Text`
  color: #f6f9ff;
  font-size: 22px;
  font-weight: 800;
`;

const Meta = sc.Text`
  color: #d4deed;
  font-size: 13px;
  margin-top: 2px;
`;

const Suggestion = sc.Text`
  color: #9ac5ff;
  font-size: 14px;
  margin-top: 10px;
  font-weight: 700;
`;

function weightToText(weight: WeatherHeaderProps["clothingWeight"]) {
  if (weight === "heavy_layers")
    return "Heavy layers suggested: coats, sweaters, and wool textures.";
  if (weight === "mid_layers")
    return "Mid layers suggested: shirts, chinos, and light jackets.";
  return "Light layers suggested: shorts, linen, and breathable tops.";
}

export function WeatherHeader({
  city,
  condition,
  temperatureC,
  clothingWeight,
  isLoading,
  onRefresh,
}: WeatherHeaderProps) {
  return (
    <Shell
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 320 }}
    >
      <HeaderRow>
        <View>
          <City>{isLoading ? "Syncing forecast..." : city}</City>
          <Meta>
            {isLoading
              ? "Fetching weather data..."
              : `${temperatureC.toFixed(1)}°C • ${condition}`}
          </Meta>
        </View>
        {!isLoading && onRefresh && (
          <Pressable onPress={onRefresh} hitSlop={10}>
            <Ionicons name="refresh" size={20} color="#d4deed" />
          </Pressable>
        )}
      </HeaderRow>
      {!isLoading && <Suggestion>{weightToText(clothingWeight)}</Suggestion>}
    </Shell>
  );
}
