
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ItemWithCollection } from "../../../database/models/Item";

interface DashboardItemRowProps {
  item: ItemWithCollection;
}

export default function DashboardItemRow({
  item,
}: DashboardItemRowProps) {
  const color = item.collectionColor ?? "#2563EB";
  const icon = item.collectionIcon ?? "📦";

  const handlePress = () => {
    router.push(
      `/collections/${item.collectionId}/items/${item.id}`
    );
  };

  return (
    <Pressable
      style={styles.itemCard}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.name} in ${item.collectionName}`}
    >
      <View
        style={[
          styles.itemIcon,
          { backgroundColor: `${color}20` },
        ]}
      >
        <Text style={styles.itemEmoji}>{icon}</Text>
      </View>

      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.name}
        </Text>

        <Text style={styles.collectionName} numberOfLines={1}>
          {item.collectionName}
        </Text>
      </View>

      {item.favorite && (
        <Ionicons
          name="star"
          size={16}
          color="#F59E0B"
        />
      )}

      <Ionicons
        name="chevron-forward"
        size={18}
        color="#94A3B8"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: {
    flex: 1,
  },
  itemEmoji: {
    fontSize: 23,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  collectionName: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
});
