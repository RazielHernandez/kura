import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export interface CollectionStep {
  number: number;
  title: string;
}

interface CollectionStepIndicatorProps {
  currentStep: number;
  steps?: CollectionStep[];
  onStepPress?: (step: number) => void;
}

const DEFAULT_STEPS: CollectionStep[] = [
  { number: 1, title: "Appearance" },
  { number: 2, title: "Details" },
  { number: 3, title: "Fields" },
];

export function CollectionStepIndicator({
  currentStep,
  steps = DEFAULT_STEPS,
  onStepPress,
}: CollectionStepIndicatorProps) {
  return (
    <View style={styles.container}>
      {steps.map((step) => {
        const active = currentStep === step.number;
        const completed = currentStep > step.number;
        const canNavigateBack =
          step.number < currentStep && Boolean(onStepPress);

        return (
          <Pressable
            key={step.number}
            style={styles.stepItem}
            onPress={() => onStepPress?.(step.number)}
            disabled={!canNavigateBack}
          >
            <View
              style={[
                styles.stepLine,
                (active || completed) && styles.activeStepLine,
              ]}
            />

            <Text
              style={[
                styles.stepLabel,
                active && styles.activeStepLabel,
                completed && styles.completedStepLabel,
              ]}
            >
              {step.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 12,
    gap: 12,
  },

  stepItem: {
    flex: 1,
    gap: 8,
  },

  stepLine: {
    height: 4,
    borderRadius: 4,
    backgroundColor: "#E2E8F0",
  },

  activeStepLine: {
    backgroundColor: "#2563EB",
  },

  stepLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },

  activeStepLabel: {
    color: "#2563EB",
    fontWeight: "700",
  },

  completedStepLabel: {
    color: "#475569",
    fontWeight: "600",
  },
});
