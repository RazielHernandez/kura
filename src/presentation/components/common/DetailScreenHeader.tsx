import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export interface DetailHeaderAction {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color?: string;
  backgroundColor?: string;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel: string;
}

interface DetailScreenHeaderProps {
  // Navigation
  onBack?: () => void;
  showBackButton?: boolean;

  // Title
  title?: string;
  subtitle?: string;
  titleColor?: string;
  subtitleColor?: string;

  // Appearance
  backgroundColor?: string;
  iconButtonBackgroundColor?: string;
  backButtonColor?: string;
  containerStyle?: ViewStyle;

  // Actions
  actions?: DetailHeaderAction[];
  // Right-side text
  rightText?: string;
}

export function DetailScreenHeader({
  onBack,
  showBackButton = true,

  title,
  subtitle,
  titleColor = "#0F172A",
  subtitleColor = "#64748B",

  backgroundColor = "#F8FAFC",
  iconButtonBackgroundColor = "#FFFFFF",
  backButtonColor = "#0F172A",
  containerStyle,

  actions = [],
  rightText,
}: DetailScreenHeaderProps) {
  const showTitle = Boolean(title || subtitle);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor },
        containerStyle,
      ]}
    >
      {/* Left: Back button */}
      <View style={styles.sideContainer}>
        {showBackButton && onBack ? (
          <Pressable
            style={[
              styles.iconButton,
              { backgroundColor: iconButtonBackgroundColor },
            ]}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={backButtonColor}
            />
          </Pressable>
        ) : null}
      </View>

      {/* Center: Title and subtitle */}
      <View
        style={styles.titleContainer}
        pointerEvents="none"
      >
        {title ? (
            <Text
            style={[styles.title, { color: titleColor }]}
            numberOfLines={1}
            >
            {title}
            </Text>
        ) : null}

        {subtitle ? (
            <Text
            style={[styles.subtitle, { color: subtitleColor }]}
            numberOfLines={1}
            >
            {subtitle}
            </Text>
        ) : null}
      </View>

      {/* Right: Optional text and actions */}
      <View style={[styles.rightContainer]}>
            {rightText ? (
                <Text
                style={[styles.rightText, { color: subtitleColor }]}
                numberOfLines={1}
                >
                {rightText}
                </Text>
            ) : null}

        <View style={styles.actions}>
            {actions.map((action, index) => (
            <Pressable
                key={`${action.accessibilityLabel}-${index}`}
                style={[
                styles.iconButton,
                {
                    backgroundColor:
                    action.backgroundColor ??
                    iconButtonBackgroundColor,
                },
                action.disabled && styles.disabledButton,
                ]}
                onPress={action.onPress}
                disabled={action.disabled || action.loading}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
                hitSlop={8}
            >
                {action.loading ? (
                <ActivityIndicator
                    size="small"
                    color={action.color ?? "#2563EB"}
                />
                ) : (
                <Ionicons
                    name={action.icon}
                    size={21}
                    color={action.color ?? "#2563EB"}
                />
                )}
            </Pressable>
            ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 60,
    paddingHorizontal: 24,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    },

    sideContainer: {
    flexDirection: "row",
    alignItems: "center",
    },

    titleContainer: {
    position: "absolute",
    left: 76,
    right: 76,
    alignItems: "center",
    justifyContent: "center",
    },

  title: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 3,
  },

  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.5,
  },

  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginLeft: "auto",
  },

  rightText: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "right",
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});