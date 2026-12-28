import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

interface CollectionPreviewProps {
  icon: string;
  color: string;
  name: string;
  description: string;
  fieldsCount: number;
}

export function CollectionPreview({
  icon,
  color,
  name,
  description,
  fieldsCount,
}: CollectionPreviewProps) {
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: color },
        ]}
      >
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {name.trim() || "Collection name"}
        </Text>

        <Text
          style={[
            styles.description,
            !description.trim() && styles.placeholder,
          ]}
          numberOfLines={2}
        >
          {description.trim() ||
            "Add a description to your collection."}
        </Text>

        <Text style={styles.fieldsCount}>
          {fieldsCount}{" "}
          {fieldsCount === 1 ? "custom field" : "custom fields"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 24,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 14,
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  icon: {
    fontSize: 27,
  },

  info: {
    flex: 1,
    gap: 4,
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },

  description: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  placeholder: {
    fontStyle: "italic",
    color: "#94A3B8",
  },

  fieldsCount: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 8,
    fontWeight: "500",
  },
});
