import React from "react"
import {
  Text,
  View,
  StyleSheet,
  Pressable
} from "react-native";

interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  onDeletedPress?: () => void;
  onAddPress?: () => void;
}

export default function ScreenHeader({
  title,
  subtitle,
  onDeletedPress,
  onAddPress,
}: ScreenHeaderProps) {
    return (
        <View style={styles.header}>
            <View>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>
                    {subtitle}
                </Text>
            </View>

            {(onDeletedPress || onAddPress) && (
                <View style={styles.headerActions}>
                    {onDeletedPress && (
                        <Pressable
                            style={styles.deletedButton}
                            onPress={onDeletedPress}
                        >
                            <Text style={styles.deletedButtonText}>
                                Deleted
                            </Text>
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
    )
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 24,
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
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: "#E2E8F0",
    },
    deletedButtonText: {
        color: "#475569",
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
})