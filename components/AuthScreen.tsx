import React, { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import sc from "styled-components/native";
import { useAuth } from "@/services/auth-context";

const AppShell = sc(SafeAreaView)`
  flex: 1;
  background-color: #0b1119;
`;

const Container = sc(ScrollView)`
  flex: 1;
  padding: 24px;
`;

const HeroGradient = sc(LinearGradient)`
  border-radius: 20px;
  padding: 32px 24px;
  margin-bottom: 32px;
  align-items: center;
`;

const Logo = sc.Text`
  color: #9ac5ff;
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 12px;
`;

const TagLine = sc.Text`
  color: #b7c5db;
  font-size: 14px;
  text-align: center;
`;

const Form = sc.View`
  margin-bottom: 24px;
`;

const FormLabel = sc.Text`
  color: #d4e5f5;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Input = sc(TextInput)`
  background-color: rgba(25, 35, 48, 0.5);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 14px;
  color: #f3f8ff;
  font-size: 14px;
  margin-bottom: 14px;
`;

const SubmitButton = sc(Pressable)`
  background-color: #9ac5ff;
  border-radius: 10px;
  padding: 14px;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
`;

const SubmitButtonText = sc.Text`
  color: #0b1119;
  font-size: 14px;
  font-weight: 700;
`;

const ToggleButton = sc(Pressable)`
  padding: 12px;
  align-items: center;
  justify-content: center;
`;

const ToggleButtonText = sc.Text`
  color: #8dd3ae;
  font-size: 13px;
  font-weight: 600;
`;

export function AuthScreen() {
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!isLogin && !name) {
      Alert.alert("Error", "Please enter your name");
      return;
    }

    setLoading(true);
    try {
      let success = false;
      if (isLogin) {
        success = await login(email, password);
        if (!success) {
          Alert.alert("Error", "Invalid email or password");
        }
      } else {
        success = await signup(email, password, name);
        if (!success) {
          Alert.alert("Error", "Account already exists or signup failed");
        }
      }
    } catch {
      Alert.alert("Error", "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <Container>
        <HeroGradient
          colors={["rgba(154, 197, 255, 0.1)", "rgba(141, 211, 174, 0.05)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Logo>✨ Style-Sync</Logo>
          <TagLine>
            AI-powered wardrobe management & smart outfit suggestions
          </TagLine>
        </HeroGradient>

        <Form>
          <FormLabel>Email</FormLabel>
          <Input
            placeholder="you@example.com"
            placeholderTextColor="#7487a3"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {!isLogin && (
            <>
              <FormLabel>Name</FormLabel>
              <Input
                placeholder="Your name"
                placeholderTextColor="#7487a3"
                value={name}
                onChangeText={setName}
                editable={!loading}
              />
            </>
          )}

          <FormLabel>Password</FormLabel>
          <Input
            placeholder="••••••••"
            placeholderTextColor="#7487a3"
            value={password}
            onChangeText={setPassword}
            editable={!loading}
            secureTextEntry
          />
        </Form>

        <SubmitButton onPress={handleAuth} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#0b1119" />
          ) : (
            <SubmitButtonText>
              {isLogin ? "Sign In" : "Create Account"}
            </SubmitButtonText>
          )}
        </SubmitButton>

        <View style={{ alignItems: "center" }}>
          <Text style={{ color: "#8a9bb5", fontSize: 13, marginBottom: 12 }}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </Text>
          <ToggleButton onPress={() => setIsLogin(!isLogin)} disabled={loading}>
            <ToggleButtonText>
              {isLogin ? "Create Account" : "Sign In Instead"}
            </ToggleButtonText>
          </ToggleButton>
        </View>
      </Container>
    </AppShell>
  );
}
