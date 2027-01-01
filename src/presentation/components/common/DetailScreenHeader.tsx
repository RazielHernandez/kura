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
  backText?: string;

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
  rightText?: string;
}

export function DetailScreenHeader({
  onBack,
  backText,

  title,
  subtitle,
  titleColor = "#0F172A",
  subtitleColor = "#64748B",

  backgroundColor = "#F8FAFC",
  iconButtonBackgroundColor = "#1ca38f",
  backButtonColor = "#d6fef6",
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
        {onBack ? (
          <Pressable
            style={[
              styles.backButton,
              { backgroundColor: iconButtonBackgroundColor },
            ]}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={backText || "Go back"}
            hitSlop={8}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={backButtonColor}
            />

            {backText ? (
              <Text
                style={[
                  styles.backText,
                  { color: backButtonColor },
                ]}
                numberOfLines={1}
              >
                {backText}
              </Text>
            ) : null}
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
    paddingHorizontal: 12,
    paddingVertical: 12,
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

  backButton: {
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  backText: {
    fontSize: 13,
    fontWeight: "600",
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