import React from "react";
import { Pressable, View } from "react-native";
import { MotiView } from "moti";
import sc from "styled-components/native";

export type ClosetItemModel = {
  id: string;
  name: string;
  category: string;
  imageUri: string;
  colorHex: string;
  colorName: string;
  lastWornLabel: string;
};

type ClosetItemProps = {
  item: ClosetItemModel;
  index: number;
  colorBlindMode: boolean;
  onPress?: (item: ClosetItemModel) => void;
};

const Card = sc(MotiView)`
  flex: 1;
  margin: 8px;
  border-radius: 14px;
  padding: 14px;
  background-color: rgba(22, 28, 36, 0.72);
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.11);
  min-height: 200px;
  justify-content: space-between;
`;

const CategoryBadge = sc.Text`
  font-size: 10px;
  font-weight: 700;
  color: #9ac5ff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
`;

const Name = sc.Text`
  color: #f5f7fb;
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 10px;
`;

const ColorContainer = sc.View`
  align-items: center;
  margin-bottom: 12px;
`;

const ColorSwatch = sc.View<{ colorHex: string }>`
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background-color: ${({ colorHex }: { colorHex: string }) => colorHex};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.2);
  margin-bottom: 8px;
`;

const ColorName = sc.Text`
  color: #d8e1f0;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
`;

const ColorHex = sc.Text`
  color: #8a9bb5;
  font-size: 10px;
  margin-top: 4px;
  font-family: monospace;
`;

const MetaRow = sc.View`
  border-top-width: 1px;
  border-top-color: rgba(255, 255, 255, 0.08);
  padding-top: 10px;
  margin-top: 10px;
`;

const MetaLabel = sc.Text`
  color: #7487a3;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
`;

const MetaValue = sc.Text`
  color: #bac7da;
  font-size: 12px;
  margin-top: 3px;
`;

export function ClosetItem({
  item,
  index,
  colorBlindMode,
  onPress,
}: ClosetItemProps) {
  return (
    <Pressable onPress={() => onPress?.(item)}>
      <Card
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          delay: index * 50,
          type: "timing",
          duration: 300,
        }}
      >
        <CategoryBadge>{item.category}</CategoryBadge>
        <Name>{item.name}</Name>

        <ColorContainer>
          <ColorSwatch colorHex={item.colorHex} />
          <ColorName>
            {colorBlindMode ? item.colorName : item.colorName}
          </ColorName>
          {!colorBlindMode && <ColorHex>{item.colorHex}</ColorHex>}
        </ColorContainer>

        <MetaRow>
          <MetaLabel>Last Worn</MetaLabel>
          <MetaValue>{item.lastWornLabel}</MetaValue>
        </MetaRow>
      </Card>
    </Pressable>
  );
}
