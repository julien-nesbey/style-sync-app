import React, { useEffect, useState, useMemo } from "react";
import { ActivityIndicator, Dimensions, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BarChart, PieChart } from "react-native-chart-kit";
import { MotiView } from "moti";
import sc from "styled-components/native";
import { getStyleReport } from "@/services/api";

const screenWidth = Dimensions.get("window").width;

// Sample closet for analytics demo
const SAMPLE_CLOSET = [
  {
    id: "1",
    name: "Navy Overshirt",
    category: "Top Layer",
    colorHex: "#243451",
    lastWornLabel: "2 days ago",
  },
  {
    id: "2",
    name: "Beige Trousers",
    category: "Bottom",
    colorHex: "#C5AD88",
    lastWornLabel: "1 week ago",
  },
  {
    id: "3",
    name: "Olive Knit",
    category: "Mid Layer",
    colorHex: "#6B7B4C",
    lastWornLabel: "Yesterday",
  },
  {
    id: "4",
    name: "Charcoal Coat",
    category: "Outerwear",
    colorHex: "#36454F",
    lastWornLabel: "3 weeks ago",
  },
];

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

const AppShell = sc(SafeAreaView)`
  flex: 1;
  background-color: #0b1119;
`;

const ScreenContainer = sc(ScrollView)`
  flex: 1;
  padding: 16px;
  padding-bottom: 36px;
`;

const ScreenTitle = sc.Text`
  color: #f6f9ff;
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 12px;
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

const LoadingContainer = sc.View`
  padding: 24px;
  align-items: center;
  justify-content: center;
`;

const ErrorText = sc.Text`
  color: #ff8a8a;
  font-size: 13px;
  padding: 12px;
  border-radius: 8px;
  background-color: rgba(255, 138, 138, 0.1);
  margin-bottom: 12px;
`;

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStyleReport(SAMPLE_CLOSET as any);
      setAnalytics(data);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to load analytics";
      setError(errorMsg);
      console.error("Analytics loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  const barValues = useMemo(() => {
    if (!analytics?.top_colors) return [];
    return analytics.top_colors.map((color: any) => 1); // Simplified bar chart
  }, [analytics]);

  if (loading) {
    return (
      <AppShell>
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
            Generating style report...
          </Text>
        </LoadingContainer>
      </AppShell>
    );
  }

  const dormantPercent = analytics?.dormant_percentage ?? 38;
  const utilizationPercent = analytics?.utilization_percentage ?? 62;

  return (
    <AppShell>
      <ScreenContainer>
        <ScreenTitle>Style Analytics</ScreenTitle>

        {error && <ErrorText>{error}</ErrorText>}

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
                count: utilizationPercent,
                color: "#8dd3ae",
                legendFontColor: "#dce6f8",
                legendFontSize: 12,
              },
              {
                name: "Dormant",
                count: dormantPercent,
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
            Sustainability signal: {Math.round(dormantPercent)}% of items were
            not worn in the past six months.
          </ChartHint>
        </Card>

        <Card
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 120, type: "timing", duration: 380 }}
        >
          <CardTitle>Top Worn Colors</CardTitle>
          {analytics?.top_colors?.length ? (
            <BarChart
              data={{
                labels: (analytics.top_colors || []).map((c: any) =>
                  c.name.substring(0, 6),
                ),
                datasets: [
                  {
                    data: (analytics.top_colors || []).map(
                      (c: any) => c.percentage || 1,
                    ),
                  },
                ],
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
          ) : (
            <Text
              style={{ color: "#b7c5db", fontSize: 13, paddingVertical: 20 }}
            >
              No color data available yet.
            </Text>
          )}
        </Card>
      </ScreenContainer>
    </AppShell>
  );
}
