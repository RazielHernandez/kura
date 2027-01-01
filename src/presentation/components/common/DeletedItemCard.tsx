import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface DeletedItemCardProps {
  name: string;
  icon?: string | null;
  description?: string | null;
  isRestoring: boolean;
  isDeleting: boolean;
  isBusy: boolean;
  onRestore: () => void;
  onDelete: () => void;
}

export default function DeletedItemCard({
  name,
  icon,
  description,
  isRestoring,
  isDeleting,
  isBusy,
  onRestore,
  onDelete,
}: DeletedItemCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.itemInfo}>
        <View style={styles.iconContainer}>
          <Text style={styles.itemIcon}>
            {icon ?? "📦"}
          </Text>
        </View>

        <View style={styles.itemDetails}>
          <Text style={styles.itemName} numberOfLines={1}>
            {name}
          </Text>

          {description ? (
            <Text style={styles.description} numberOfLines={2}>
              {description}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[
            styles.restoreButton,
            isBusy && styles.disabledButton,
          ]}
          disabled={isBusy}
          onPress={onRestore}
          accessibilityRole="button"
          accessibilityLabel={`Restore ${name}`}
        >
          {isRestoring ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="refresh-outline"
                size={18}
                color="#FFFFFF"
              />
              {/* <Text style={styles.buttonText}>Restore</Text> */}
            </>
          )}
        </Pressable>

        <Pressable
          style={[
            styles.deleteButton,
            isBusy && styles.disabledButton,
          ]}
          disabled={isBusy}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Permanently delete ${name}`}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="trash-outline"
                size={18}
                color="#FFFFFF"
              />
              {/* <Text style={styles.buttonText}>Delete</Text> */}
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#3FBFA1",
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  itemInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  itemIcon: {
    fontSize: 22,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  description: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  restoreButton: {
    backgroundColor: "#1FA69D",
    width: 48,
    minHeight: 48,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  deleteButton: {
    backgroundColor: "#DC2626",
    width: 48,
    minHeight: 48,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
