import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

interface SettingsCardButtonProps {
  title: string;
  color?: string;
  variant?: "primary" | "secondary";
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export default function SettingsCardButton({
  title,
  color = "#2563EB",
  variant = "primary",
  onPress,
  loading = false,
  disabled = false,
  style,
}: SettingsCardButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      style={[
        styles.button,
        {
          backgroundColor: isPrimary ? color : `${color}20`,
        },
        (disabled || loading) && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator
          color={isPrimary ? "#FFFFFF" : color}
        />
      ) : (
        <Text
          style={[
            styles.text,
            { color: isPrimary ? "#FFFFFF" : color },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  text: {
    fontSize: 15,
    fontWeight: "600",
  },

  disabled: {
    opacity: 0.5,
  },
});
