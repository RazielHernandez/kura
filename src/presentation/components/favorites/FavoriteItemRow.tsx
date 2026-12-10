import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ItemWithCollection } from "../../../database/models/Item";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";


export default function FavoriteItemRow({
  item,
}: {
  item: ItemWithCollection;
}) {
  const color = item.collectionColor ?? "#2563EB";
  const icon = item.collectionIcon ?? "📦";

  return (
    <Pressable
      style={styles.itemCard}
      onPress={() =>
        router.push(
          `/collections/${item.collectionId}/items/${item.id}`
        )
      }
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

      <Ionicons name="star" size={18} color="#F59E0B" />

      <Ionicons
        name="chevron-forward"
        size={18}
        color="#94A3B8"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  collectionName: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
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
    alignItems: "center",
    justifyContent: "center",
  },
  itemEmoji: {
    fontSize: 23,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
})