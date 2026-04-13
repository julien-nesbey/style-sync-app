import { ClosetItemModel } from "@/components/ClosetItem";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.101:8000";

type WeatherPayload = {
  city: string;
  condition: string;
  temperatureC: number;
  clothingWeight: "heavy_layers" | "mid_layers" | "light_layers";
};

type DominantColor = {
  hex: string;
  name: string;
  percentage: number;
};

type ImageProcessResponse = {
  dominant_colors: DominantColor[];
  accessible_description: string;
  transparent_image_base64?: string;
};

type ColorMatchResponse = {
  item_a: DominantColor;
  item_b: DominantColor;
  accessible_match_text: string;
};

type ClosetUtilizationResponse = {
  total_items: number;
  worn_items: number;
  utilization_percentage: number;
};

type StyleAnalyticsResponse = {
  closet_utilization: {
    worn_items: number;
    total_items: number;
    utilization_percent: number;
    dormant_items: number;
  };
  color_usage_top: {
    label: string;
    count: int;
  }[];
};

// Weather API
export async function getWeatherRecommendation(
  lat: number,
  lon: number,
): Promise<WeatherPayload> {
  const response = await fetch(
    `${API_BASE_URL}/api/weather/recommendation?lat=${lat}&lon=${lon}`,
  );
  if (!response.ok) throw new Error("Failed to fetch weather");
  const data = await response.json();

  return {
    city: data.city,
    condition: data.condition,
    temperatureC: data.temperature_c,
    clothingWeight: data.clothing_weight,
  };
}

// Image Processing API
export async function processImage(
  base64String: string,
): Promise<ImageProcessResponse> {
  const response = await fetch(`${API_BASE_URL}/api/image/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      base64_image: base64String,
      include_transparent_image: true,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Upload error details:", errText);
    throw new Error(`Failed to process image: ${errText}`);
  }
  return response.json();
}

export async function matchTwoItems(
  base64A: string,
  base64B: string,
): Promise<ColorMatchResponse> {
  const response = await fetch(`${API_BASE_URL}/api/image/match`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      item_a_base64: base64A,
      item_b_base64: base64B,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Match error details:", errText);
    throw new Error(`Failed to match items: ${errText}`);
  }
  return response.json();
}

// Analytics API
export async function getStyleReport(
  closetItems: ClosetItemModel[],
  referenceDate?: string,
): Promise<StyleAnalyticsResponse> {
  const payload = {
    items: closetItems.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      color_hex: item.colorHex || null,
      color_name: item.colorName || null,
      last_worn: new Date().toISOString(),
      tags: [item.category],
    })),
    reference_date: referenceDate || new Date().toISOString().split("T")[0],
  };

  const response = await fetch(`${API_BASE_URL}/api/analytics/style-report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error("Failed to fetch analytics");
  return response.json();
}

export async function getClosetUtilization(
  closetItems: ClosetItemModel[],
  referenceDate?: string,
): Promise<ClosetUtilizationResponse> {
  const payload = {
    items: closetItems.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      color_hex: item.colorHex || null,
      color_name: item.colorName || null,
      last_worn: new Date().toISOString(),
      tags: [item.category],
    })),
    reference_date: referenceDate || new Date().toISOString().split("T")[0],
  };

  const response = await fetch(
    `${API_BASE_URL}/api/analytics/closet-utilization`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) throw new Error("Failed to fetch closet utilization");
  return response.json();
}
