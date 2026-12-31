
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { CustomList } from "../../../database/models/CustomList";

interface DeletedCustomListCardProps {
  list: CustomList;
  isRestoring: boolean;
  isDeleting: boolean;
  isBusy: boolean;
  onRestore: () => void;
  onDelete: () => void;
}

export default function DeletedCustomListCard({
  list,
  isRestoring,
  isDeleting,
  isBusy,
  onRestore,
  onDelete,
}: DeletedCustomListCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.listInfo}>
        <View style={styles.iconContainer}>
          <Text style={styles.listIcon}>
            {list.icon ?? "📚"}
          </Text>
        </View>

        <View style={styles.listDetails}>
          <Text style={styles.listName} numberOfLines={1}>
            {list.name}
          </Text>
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
            accessibilityLabel={`Restore ${list.name}`}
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
            accessibilityLabel={`Permanently delete ${list.name}`}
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
    borderColor: "#28B999",
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  listInfo: {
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
  listIcon: {
    fontSize: 22,
  },
  listDetails: {
    flex: 1,
  },
  listName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  
    actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    },
    restoreButton: {
    backgroundColor: "#1FA69D",
    width: 48,
    minHeight: 46,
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
    minHeight: 46,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    },
    buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
    },
    disabledButton: {
    opacity: 0.5,
    },

});
