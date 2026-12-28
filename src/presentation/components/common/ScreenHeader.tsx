import React from "react";
import {
  Text,
  View,
  StyleSheet,
  Pressable,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

interface ScreenHeaderProps {
  title: string;
  subtitle: string;

  showBackButton?: boolean;
  onBackPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;

  onDeletedPress?: () => void;
  onAddPress?: () => void;
}

export default function ScreenHeader({
  title,
  subtitle,
  showBackButton = false,
  onBackPress,
  icon,
  iconColor = "#138f74",
  onDeletedPress,
  onAddPress,
}: ScreenHeaderProps) {

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View style={styles.header}>

      <View style={styles.headerContent}>

        {showBackButton && (
          <Pressable
            style={styles.backButton}
            onPress={handleBackPress}
            hitSlop={8}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color="#334155"
            />
          </Pressable>
        )}

        {icon && (
          <View style={styles.iconContainer}>
            <Ionicons
              name={icon}
              size={28}
              color={iconColor}
            />
          </View>
        )}

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>

      </View>

      {(onDeletedPress || onAddPress) && (
        <View style={styles.headerActions}>

          {onDeletedPress && (
            <Pressable
              style={styles.deletedButton}
              onPress={onDeletedPress}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color="#525252"
              />
            </Pressable>
          )}

          {onAddPress && (
            <Pressable
              style={styles.addButton}
              onPress={onAddPress}
            >
              <Text style={styles.addButtonText}>+</Text>
            </Pressable>
          )}

        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(37, 99, 235, 0.06)",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(37, 99, 235, 0.10)",
    marginBottom: 24,
  },
  headerContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(37, 99, 235, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    flex: 1,
    paddingLeft: 8,
    paddingRight: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  deletedButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#d0d0d0",
    alignItems: "center",
    justifyContent: "center",
  },
  deletedButtonText: {
    color: "#f9f9f9",
    fontWeight: "600",
    fontSize: 13,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 34,
  },
});
