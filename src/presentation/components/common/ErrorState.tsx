import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ErrorStateProps {
  title?: string;
  message: string;
  details?: string;
  additionalInfo?: string;

  icon?: keyof typeof Ionicons.glyphMap;

  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  isLoading?: boolean;

  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  details,
  additionalInfo,
  icon = "alert-circle-outline",
  primaryActionLabel,
  onPrimaryAction,
  isLoading = false,
  secondaryActionLabel,
  onSecondaryAction,
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={36}
          color="#DC2626"
        />
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.message}>{message}</Text>

      {additionalInfo ? (
        <Text style={styles.additionalInfo}>
          {additionalInfo}
        </Text>
      ) : null}

      {details ? (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailsLabel}>
            Error details
          </Text>

          <Text style={styles.detailsText}>
            {details}
          </Text>
        </View>
      ) : null}

      {primaryActionLabel && onPrimaryAction ? (
        <Pressable
          style={[
            styles.primaryButton,
            isLoading && styles.disabledButton,
          ]}
          onPress={onPrimaryAction}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {primaryActionLabel}
            </Text>
          )}
        </Pressable>
      ) : null}

      {secondaryActionLabel && onSecondaryAction ? (
        <Pressable
          style={styles.secondaryButton}
          onPress={onSecondaryAction}
        >
          <Text style={styles.secondaryButtonText}>
            {secondaryActionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },

  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },

  message: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },

  additionalInfo: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginTop: 12,
  },

  detailsContainer: {
    width: "100%",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
  },

  detailsLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 6,
  },

  detailsText: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
  },

  primaryButton: {
    marginTop: 24,
    minWidth: 130,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.6,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  secondaryButton: {
    marginTop: 18,
    padding: 8,
  },

  secondaryButtonText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "600",
  },
});
