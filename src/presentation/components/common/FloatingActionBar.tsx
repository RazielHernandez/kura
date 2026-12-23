import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export interface FloatingAction {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;

  accessibilityLabel: string;

  color?: string;
  backgroundColor?: string;

  disabled?: boolean;
  loading?: boolean;
}

interface FloatingActionBarProps {
  actions: FloatingAction[];

  orientation?: "vertical" | "horizontal";

  position?: "bottom-right" | "bottom-left" | "bottom-center";

  backgroundColor?: string;
  buttonBackgroundColor?: string;

  buttonSize?: number;
  iconSize?: number;
  gap?: number;

  bottom?: number;
  horizontalOffset?: number;

  showContainer?: boolean;
}

export function FloatingActionBar({
  actions,

  orientation = "vertical",
  position = "bottom-right",

  backgroundColor = "#FFFFFF",
  buttonBackgroundColor = "#F8FAFC",

  buttonSize = 44,
  iconSize = 21,
  gap = 10,

  bottom = 24,
  horizontalOffset = 24,

  showContainer = true,
}: FloatingActionBarProps) {
  if (actions.length === 0) return null;

  const positionStyle =
    position === "bottom-left"
      ? { left: horizontalOffset }
      : position === "bottom-center"
      ? { alignSelf: "center" as const }
      : { right: horizontalOffset };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.positionContainer,
        { bottom },
        positionStyle,
      ]}
    >
      <View
        style={[
          styles.actionBar,
          {
            flexDirection:
              orientation === "vertical"
                ? "column"
                : "row",
            backgroundColor: showContainer
              ? backgroundColor
              : "transparent",
            gap,
          },
          showContainer && styles.containerDecoration,
        ]}
      >
        {actions.map((action, index) => (
          <Pressable
            key={`${action.accessibilityLabel}-${index}`}
            style={({ pressed }) => [
              styles.actionButton,
              {
                width: buttonSize,
                height: buttonSize,
                borderRadius: buttonSize * 0.3,
                backgroundColor:
                  action.backgroundColor ??
                  buttonBackgroundColor,
              },
              action.disabled && styles.disabledButton,
              pressed && !action.disabled && styles.pressedButton,
            ]}
            onPress={action.onPress}
            disabled={action.disabled || action.loading}
            accessibilityRole="button"
            accessibilityLabel={action.accessibilityLabel}
          >
            {action.loading ? (
              <ActivityIndicator
                size="small"
                color={action.color ?? "#2563EB"}
              />
            ) : (
              <Ionicons
                name={action.icon}
                size={iconSize}
                color={action.color ?? "#2563EB"}
              />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  positionContainer: {
    position: "absolute",
    zIndex: 100,
    elevation: 8,
  },

  actionBar: {
    alignItems: "center",
    padding: 8,
  },

  containerDecoration: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 10,

    elevation: 8,
  },

  actionButton: {
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },

  pressedButton: {
    opacity: 0.7,
    transform: [{ scale: 0.94 }],
  },
});
