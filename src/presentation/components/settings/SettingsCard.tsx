import { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SettingsCardProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  children: ReactNode;
  style?: ViewStyle;
}

export default function SettingsCard({
  title,
  icon,
  accentColor = "#2563EB",
  children,
  style,
}: SettingsCardProps) {
  return (
    <View
      style={[
        styles.container,
        { borderColor: accentColor },
        style,
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: `${accentColor}15` },
          ]}
        >
          <Ionicons
            name={icon}
            size={22}
            color={accentColor}
          />
        </View>

        <Text style={styles.title}>
          {title}
        </Text>
      </View>

      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#0F172A",
  },

  content: {
    gap: 12,
  },
});
