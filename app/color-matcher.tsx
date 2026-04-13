import { useRouter } from "expo-router";
import { Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { ColorMatcherModal } from "@/components/ColorMatcher";

export default function ColorMatcherScreen() {
  const router = useRouter();

  return <ColorMatcherModal onClose={() => router.back()} />;
}
