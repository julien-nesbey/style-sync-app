import React from "react";
import { ScrollView, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import sc from "styled-components/native";
import { useAuth } from "@/services/auth-context";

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
  margin-bottom: 24px;
`;

const ProfileCard = sc.View`
  border-radius: 16px;
  padding: 24px;
  background-color: rgba(154, 197, 255, 0.1);
  border-width: 1px;
  border-color: #9ac5ff;
  margin-bottom: 24px;
`;

const ProfileHeader = sc.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 16px;
`;

const AvatarCircle = sc.View`
  width: 60px;
  height: 60px;
  border-radius: 30px;
  background-color: #9ac5ff;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
`;

const AvatarText = sc.Text`
  color: #0b1119;
  font-size: 24px;
  font-weight: 700;
`;

const ProfileInfo = sc.View``;

const ProfileName = sc.Text`
  color: #f6f9ff;
  font-size: 18px;
  font-weight: 700;
`;

const ProfileEmail = sc.Text`
  color: #b7c5db;
  font-size: 13px;
  margin-top: 4px;
`;

const Section = sc.View`
  margin-bottom: 24px;
`;

const SectionTitle = sc.Text`
  color: #d4e5f5;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
`;

const StatCard = sc.View`
  flex-direction: row;
  background-color: rgba(25, 35, 48, 0.74);
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 8px;
  align-items: center;
  justify-content: space-between;
`;

const StatLabel = sc.Text`
  color: #b7c5db;
  font-size: 13px;
`;

const StatValue = sc.Text`
  color: #9ac5ff;
  font-size: 14px;
  font-weight: 700;
`;

const ActionButton = sc(Pressable)<{ variant?: "primary" | "danger" }>`
  padding: 14px;
  border-radius: 10px;
  background-color: ${(props: any) =>
    props.variant === "danger"
      ? "rgba(255, 138, 138, 0.2)"
      : "rgba(141, 211, 174, 0.2)"};
  border-width: 1px;
  border-color: ${(props: any) => (props.variant === "danger" ? "#ff8a8a" : "#8dd3ae")};
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
`;

const ActionButtonText = sc.Text<{ variant?: "primary" | "danger" }>`
  color: ${(props: any) => (props.variant === "danger" ? "#ff8a8a" : "#8dd3ae")};
  font-size: 14px;
  font-weight: 600;
`;

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!user) {
    return (
      <AppShell>
        <ScreenContainer>
          <ScreenTitle>Profile</ScreenTitle>
          <Text style={{ color: "#b7c5db" }}>Loading...</Text>
        </ScreenContainer>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <ScreenContainer>
        <ScreenTitle>My Profile</ScreenTitle>

        <ProfileCard>
          <ProfileHeader>
            <AvatarCircle>
              <AvatarText>{getInitials(user.name || user.email)}</AvatarText>
            </AvatarCircle>
            <ProfileInfo>
              <ProfileName>{user.name || "User"}</ProfileName>
              <ProfileEmail>{user.email}</ProfileEmail>
            </ProfileInfo>
          </ProfileHeader>
        </ProfileCard>

        <Section>
          <SectionTitle>Account Info</SectionTitle>
          <StatCard>
            <StatLabel>Email</StatLabel>
            <StatValue>{user.email}</StatValue>
          </StatCard>
          <StatCard>
            <StatLabel>Member Since</StatLabel>
            <StatValue>
              {new Date(user.created_at).toLocaleDateString()}
            </StatValue>
          </StatCard>
        </Section>

        <Section>
          <SectionTitle>Quick Actions</SectionTitle>
          <ActionButton variant="primary">
            <ActionButtonText variant="primary">
              📸 Upload New Item
            </ActionButtonText>
          </ActionButton>
          <ActionButton variant="primary">
            <ActionButtonText variant="primary">
              🎨 Match Colors
            </ActionButtonText>
          </ActionButton>
        </Section>

        <Section>
          <SectionTitle>Account</SectionTitle>
          <ActionButton variant="danger" onPress={handleLogout}>
            <ActionButtonText variant="danger">🚪 Sign Out</ActionButtonText>
          </ActionButton>
        </Section>
      </ScreenContainer>
    </AppShell>
  );
}
