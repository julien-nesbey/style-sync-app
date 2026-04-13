import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  NavigationContainer,
  Theme as NavigationTheme,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MotiView } from "moti";
import { MaterialIcons } from "@expo/vector-icons";
import { BarChart, PieChart } from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient";
import sc from "styled-components/native";

import { ClosetItem, ClosetItemModel } from "./components/ClosetItem";
import { WeatherHeader } from "./components/WeatherHeader";

type WeatherPayload = {
  city: string;
  condition: string;
  temperatureC: number;
  clothingWeight: "heavy_layers" | "mid_layers" | "light_layers";
};

type RootTabParamList = {
  Closet: undefined;
  Analytics: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const screenWidth = Dimensions.get("window").width;

const MOCK_WEATHER: WeatherPayload = {
  city: "Paris",
  condition: "Clouds",
  temperatureC: 10.2,
  clothingWeight: "heavy_layers",
};

const MOCK_CLOSET: ClosetItemModel[] = [
  {
    id: "1",
    name: "Navy Overshirt",
    category: "Top Layer",
    imageUri:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&q=80",
    colorHex: "#243451",
    colorName: "Navy Blue",
    lastWornLabel: "2 days ago",
  },
  {
    id: "2",
    name: "Beige Trousers",
    category: "Bottom",
    imageUri:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
    colorHex: "#C5AD88",
    colorName: "Warm Beige",
    lastWornLabel: "1 week ago",
  },
  {
    id: "3",
    name: "Olive Knit",
    category: "Mid Layer",
    imageUri:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
    colorHex: "#6B7B4C",
    colorName: "Olive Green",
    lastWornLabel: "Yesterday",
  },
  {
    id: "4",
    name: "Charcoal Coat",
    category: "Outerwear",
    imageUri:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    colorHex: "#36454F",
    colorName: "Charcoal",
    lastWornLabel: "3 weeks ago",
  },
];

const MOCK_ANALYTICS = {
  utilization: 62,
  dormant: 38,
  colorUsage: [
    {
      name: "Navy",
      count: 14,
      color: "#243451",
      legendFontColor: "#dce6f8",
      legendFontSize: 12,
    },
    {
      name: "Beige",
      count: 10,
      color: "#C5AD88",
      legendFontColor: "#dce6f8",
      legendFontSize: 12,
    },
    {
      name: "Olive",
      count: 7,
      color: "#6B7B4C",
      legendFontColor: "#dce6f8",
      legendFontSize: 12,
    },
    {
      name: "Charcoal",
      count: 5,
      color: "#36454F",
      legendFontColor: "#dce6f8",
      legendFontSize: 12,
    },
  ],
};

const AppShell = sc(SafeAreaView)`
  flex: 1;
  background-color: #0b1119;
`;

const HeroGradient = sc(LinearGradient)`
  border-radius: 20px;
  padding: 18px;
  margin-bottom: 14px;
`;

const ScreenContainer = sc(ScrollView)`
  flex: 1;
  padding: 16px;
`;

const ScreenTitle = sc.Text`
  color: #f6f9ff;
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 12px;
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

const ToggleText = sc.Text`
  color: #d8e1f0;
  font-size: 13px;
`;

const Card = sc(MotiView)`
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 14px;
  background-color: rgba(25, 35, 48, 0.74);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.11);
`;

const CardTitle = sc.Text`
  color: #f4f8ff;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 8px;
`;

const ChartHint = sc.Text`
  color: #b7c5db;
  font-size: 12px;
  margin-top: 8px;
`;

function ClosetScreen({
  colorBlindMode,
  setColorBlindMode,
  weather,
}: {
  colorBlindMode: boolean;
  setColorBlindMode: (v: boolean) => void;
  weather: WeatherPayload;
}) {
  return (
    <AppShell>
      <ScreenContainer contentContainerStyle={{ paddingBottom: 36 }}>
        <HeroGradient
          colors={["#223047", "#111927"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <ScreenTitle>Digital Closet</ScreenTitle>
          <ToggleText>
            Smart, weather-aware styling in a clean bento layout.
          </ToggleText>
        </HeroGradient>

        <WeatherHeader
          city={weather.city}
          condition={weather.condition}
          temperatureC={weather.temperatureC}
          clothingWeight={weather.clothingWeight}
        />

        <ToggleRow>
          <View>
            <Text
              style={{ color: "#e4ecfb", fontWeight: "700", marginBottom: 2 }}
            >
              Color Blind Mode
            </Text>
            <ToggleText>
              Show backend color names instead of raw hex codes.
            </ToggleText>
          </View>
          <Switch
            value={colorBlindMode}
            onValueChange={setColorBlindMode}
            thumbColor="#9ac5ff"
          />
        </ToggleRow>

        <FlatList<ClosetItemModel>
          data={MOCK_CLOSET}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={false}
          renderItem={({ item, index }) => (
            <ClosetItem
              item={item}
              index={index}
              colorBlindMode={colorBlindMode}
            />
          )}
        />
      </ScreenContainer>
    </AppShell>
  );
}

function AnalyticsScreen() {
  const barValues = useMemo(
    () => MOCK_ANALYTICS.colorUsage.map((slice) => slice.count),
    [],
  );

  return (
    <AppShell>
      <ScreenContainer contentContainerStyle={{ paddingBottom: 36 }}>
        <ScreenTitle>Style Analytics</ScreenTitle>

        <Card
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 380 }}
        >
          <CardTitle>Closet Utilization</CardTitle>
          <PieChart
            data={[
              {
                name: "Worn",
                count: MOCK_ANALYTICS.utilization,
                color: "#8dd3ae",
                legendFontColor: "#dce6f8",
                legendFontSize: 12,
              },
              {
                name: "Dormant",
                count: MOCK_ANALYTICS.dormant,
                color: "#ff8a8a",
                legendFontColor: "#dce6f8",
                legendFontSize: 12,
              },
            ]}
            width={screenWidth - 64}
            height={170}
            chartConfig={chartConfig}
            accessor="count"
            backgroundColor="transparent"
            hasLegend
            center={[0, 0]}
            paddingLeft="0"
            absolute
          />
          <ChartHint>
            Sustainability signal: {MOCK_ANALYTICS.dormant}% of items were not
            worn in the past six months.
          </ChartHint>
        </Card>

        <Card
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 120, type: "timing", duration: 380 }}
        >
          <CardTitle>Top Worn Colors</CardTitle>
          <BarChart
            data={{
              labels: MOCK_ANALYTICS.colorUsage.map((slice) => slice.name),
              datasets: [{ data: barValues }],
            }}
            width={screenWidth - 64}
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            fromZero
            chartConfig={chartConfig}
            withInnerLines={false}
            showValuesOnTopOfBars
            style={{ borderRadius: 14 }}
          />
        </Card>
      </ScreenContainer>
    </AppShell>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#1B2534",
  backgroundGradientTo: "#1B2534",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(154, 197, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(220, 230, 248, ${opacity})`,
  barPercentage: 0.52,
  propsForBackgroundLines: {
    strokeDasharray: "",
    stroke: "rgba(255,255,255,0.08)",
  },
};

const navTheme: NavigationTheme = {
  dark: true,
  colors: {
    primary: "#9ac5ff",
    background: "#0b1119",
    card: "#0f1623",
    text: "#f3f8ff",
    border: "#202a39",
    notification: "#8dd3ae",
  },
  fonts: {
    regular: { fontFamily: "System", fontWeight: "400" },
    medium: { fontFamily: "System", fontWeight: "500" },
    bold: { fontFamily: "System", fontWeight: "700" },
    heavy: { fontFamily: "System", fontWeight: "800" },
  },
};

export default function App() {
  const [colorBlindMode, setColorBlindMode] = useState(false);
  const [weather, setWeather] = useState<WeatherPayload>(MOCK_WEATHER);

  useEffect(() => {
    const loadWeather = async () => {
      try {
        // In production this should come from GPS permissions + expo-location.
        const lat = 48.8566;
        const lon = 2.3522;
        const apiBase = process.env.EXPO_PUBLIC_API_URL;
        const response = await fetch(
          `${apiBase}/api/weather/recommendation?lat=${lat}&lon=${lon}`,
        );
        if (!response.ok) {
          return;
        }
        const payload = await response.json();
        setWeather({
          city: payload.city,
          condition: payload.condition,
          temperatureC: Number(payload.temperature_c),
          clothingWeight: payload.clothing_weight,
        });
      } catch {
        // Keep mock fallback if backend is offline during local UI development.
      }
    };

    loadWeather();
  }, []);

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: "#0f1623",
            borderTopColor: "#1e2a39",
          },
          tabBarActiveTintColor: "#9ac5ff",
          tabBarInactiveTintColor: "#7487a3",
          tabBarIcon: ({ color, size }) => {
            const iconName: "checkroom" | "bar-chart" =
              route.name === "Closet" ? "checkroom" : "bar-chart";
            return <MaterialIcons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Closet">
          {() => (
            <ClosetScreen
              colorBlindMode={colorBlindMode}
              setColorBlindMode={setColorBlindMode}
              weather={weather}
            />
          )}
        </Tab.Screen>
        <Tab.Screen name="Analytics" component={AnalyticsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
