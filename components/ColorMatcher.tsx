import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { MotiView } from "moti";
import sc from "styled-components/native";
import { matchTwoItems } from "@/services/api";

type ColorMatch = {
  item_a: { hex: string; name: string };
  item_b: { hex: string; name: string };
  accessible_match_text: string;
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
  margin-bottom: 8px;
`;

const Subtitle = sc.Text`
  color: #b7c5db;
  font-size: 13px;
  margin-bottom: 20px;
`;

const Card = sc(MotiView)`
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 14px;
  background-color: rgba(25, 35, 48, 0.74);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.11);
`;

const UploadButton = sc(Pressable)`
  padding: 16px;
  border-radius: 12px;
  background-color: rgba(154, 197, 255, 0.2);
  border-width: 2px;
  border-color: #9ac5ff;
  border-style: dashed;
  align-items: center;
  justify-content: center;
`;

const UploadText = sc.Text`
  color: #9ac5ff;
  font-size: 14px;
  font-weight: 600;
`;

const ItemImage = sc.Image`
  width: 100%;
  height: 150px;
  border-radius: 12px;
  margin-top: 12px;
`;

const ResultCard = sc(MotiView)`
  border-radius: 18px;
  padding: 16px;
  background-color: rgba(154, 197, 255, 0.15);
  border-width: 1px;
  border-color: #9ac5ff;
  margin-top: 16px;
`;

const ResultText = sc.Text`
  color: #f3f8ff;
  font-size: 13px;
  line-height: 20px;
`;

const ColorSwatch = sc.View<{ color: string }>`
  width: 24px;
  height: 24px;
  border-radius: 12px;
  background-color: ${(props: any) => props.color};
  margin-right: 8px;
`;

const ColorRow = sc.View`
  flex-direction: row;
  align-items: center;
  margin-top: 8px;
`;

const ColorName = sc.Text`
  color: #d8e1f0;
  font-size: 12px;
`;

export function ColorMatcherModal({ onClose }: { onClose: () => void }) {
  const [imageA, setImageA] = useState<string | null>(null);
  const [imageB, setImageB] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ColorMatch | null>(null);

  const pickImage = async (target: "a" | "b") => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        if (target === "a") {
          setImageA(result.assets[0].base64);
        } else {
          setImageB(result.assets[0].base64);
        }
      }
    } catch {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const analyzeMatch = async () => {
    if (!imageA || !imageB) {
      Alert.alert("Error", "Please select two images first");
      return;
    }

    try {
      setLoading(true);
      const matchResult = await matchTwoItems(imageA, imageB);
      setResult(matchResult);
    } catch (err) {
      Alert.alert(
        "Error",
        "Failed to analyze color match. Make sure the backend is running.",
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <ScreenContainer contentContainerStyle={{ paddingBottom: 36 }}>
        <ScreenTitle>Smart Color Matcher</ScreenTitle>
        <Subtitle>
          Upload two garments to check if they complement each other
        </Subtitle>

        <Card
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 300 }}
        >
          <Text style={{ color: "#f4f8ff", fontSize: 14, fontWeight: "700" }}>
            Item #1
          </Text>
          <UploadButton onPress={() => pickImage("a")}>
            <UploadText>
              📷 {imageA ? "Change Photo" : "Upload Photo"}
            </UploadText>
          </UploadButton>
          {imageA && (
            <ItemImage source={{ uri: `data:image/jpeg;base64,${imageA}` }} />
          )}
        </Card>

        <Card
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 80, type: "timing", duration: 300 }}
        >
          <Text style={{ color: "#f4f8ff", fontSize: 14, fontWeight: "700" }}>
            Item #2
          </Text>
          <UploadButton onPress={() => pickImage("b")}>
            <UploadText>
              📷 {imageB ? "Change Photo" : "Upload Photo"}
            </UploadText>
          </UploadButton>
          {imageB && (
            <ItemImage source={{ uri: `data:image/jpeg;base64,${imageB}` }} />
          )}
        </Card>

        <Pressable
          onPress={analyzeMatch}
          disabled={loading || !imageA || !imageB}
          style={{
            padding: 14,
            borderRadius: 12,
            backgroundColor:
              imageA && imageB ? "#9ac5ff" : "rgba(154, 197, 255, 0.3)",
            marginTop: 16,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <ActivityIndicator color="#0b1119" />
          ) : (
            <Text style={{ color: "#0b1119", fontWeight: "700", fontSize: 14 }}>
              ✨ Analyze Match
            </Text>
          )}
        </Pressable>

        {result && (
          <ResultCard
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: 300 }}
          >
            <Text
              style={{
                color: "#9ac5ff",
                fontSize: 14,
                fontWeight: "700",
                marginBottom: 12,
              }}
            >
              Color Analysis Result
            </Text>

            <ColorRow>
              <Text style={{ color: "#d4e5f5", fontSize: 12, marginRight: 8 }}>
                Item 1:
              </Text>
              <ColorSwatch color={result.item_a.hex} />
              <ColorName>{result.item_a.name}</ColorName>
            </ColorRow>

            <ColorRow>
              <Text style={{ color: "#d4e5f5", fontSize: 12, marginRight: 8 }}>
                Item 2:
              </Text>
              <ColorSwatch color={result.item_b.hex} />
              <ColorName>{result.item_b.name}</ColorName>
            </ColorRow>

            <View
              style={{
                marginTop: 16,
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <ResultText>{result.accessible_match_text}</ResultText>
            </View>
          </ResultCard>
        )}
      </ScreenContainer>
    </AppShell>
  );
}
