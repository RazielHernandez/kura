
import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { useCustomListStore } from "../../../database/stores/customLists/customListStore";
import { CustomList } from "../../../database/models/CustomList";
import { Ionicons } from "@expo/vector-icons";

import ScreenContainer from "../../components/common/ScreenContainer";
import ScreenHeader from "../../components/common/ScreenHeader";
import { FloatingActionBar } from "../../components/common/FloatingActionBar";
import { ErrorState } from "../../components/common/ErrorState";

export function CustomListsScreen() {
  const {
    customLists,
    isLoading,
    error,
    loadCustomLists,
  } = useCustomListStore();

  useEffect(() => {
    loadCustomLists();
  }, [loadCustomLists]);

  // const renderList = ({ item }: { item: CustomList }) => {
  //   const iconColor = item.color ?? "#2563EB";

  //   return (
  //     <Pressable
  //       style={styles.listCard}
  //       onPress={() => router.push(`/custom-lists/${item.id}`)}
  //     >
  //       <View
  //         style={[
  //           styles.iconContainer,
  //           { backgroundColor: `${iconColor}18` },
  //         ]}
  //       >
  //         <Text style={[styles.listIcon, { color: iconColor }]}>
  //           {item.icon || "☷"}
  //         </Text>
  //       </View>

  //       <View style={styles.listInfo}>
  //         <Text style={styles.listName}>{item.name}</Text>
  //         <Text style={styles.listSubtitle}>Custom list</Text>
  //       </View>

  //       <Text style={styles.chevron}>›</Text>
  //     </Pressable>
  //   );
  // };

  const renderList = ({ item }: { item: CustomList }) => {
    const iconColor = item.color ?? "#198474";

    return (
      <Pressable
        style={styles.listCard}
        onPress={() => router.push(`/custom-lists/${item.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`Open custom list ${item.name}`}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: `${iconColor}18` },
          ]}
        >
          <Text style={[styles.listIcon, { color: iconColor }]}>
            {item.icon || "☷"}
          </Text>
        </View>

        <View style={styles.listInfo}>
          <Text style={styles.listName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.listSubtitle} numberOfLines={1}>
            Custom list
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color="#209479"
        />
      </Pressable>
    );
  };


  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color="#24a486" />
        </View>
      );
    }

    if (error) {
      return (
        <ErrorState
          title="Unable to load lists"
          message={error}
          primaryActionLabel="Try again"
          onPrimaryAction={loadCustomLists}
        />
      );
    }

    return (
      <View style={styles.centeredState}>
        <Text style={styles.emptyIcon}>☷</Text>

        <Text style={styles.emptyTitle}>No lists yet</Text>

        <Text style={styles.emptyDescription}>
          Create your first list to organize items from your collections.
        </Text>

        <Pressable
          style={styles.emptyButton}
          onPress={() => router.push("/custom-lists/new")}
        >
          <Text style={styles.emptyButtonText}>
            Create your first list
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={isLoading || error ? [] : customLists}
        keyExtractor={(item) => item.id}
        renderItem={renderList}
        // ListHeaderComponent={
        //   <ScreenHeader
        //     title="My Lists"
        //     subtitle="Organize your items into custom lists"
        //     icon="list-outline"
        //   />
        // }

        ListHeaderComponent={
          <>
            <ScreenHeader
              title="My Lists"
              subtitle="Organize your items into custom lists"
              icon="list-outline"
            />

            {!isLoading && !error && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Custom Lists ({customLists.length})
                </Text>

                <Pressable
                  style={styles.deletedButton}
                  onPress={() => router.push("/custom-lists/deleted")}
                  accessibilityRole="button"
                  accessibilityLabel="View deleted custom lists"
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color="#64748B"
                  />
                  <Text style={styles.deletedButtonText}>
                    Deleted
                  </Text>
                </Pressable>
              </View>
            )}
          </>
        }

        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />

      <FloatingActionBar
        position="bottom-right"
        orientation="vertical"
        backgroundColor="#1a926e53"
        actions={[
          {
            icon: "add-outline",
            accessibilityLabel: "Create new list",
            onPress: () => router.push("/custom-lists/new"),
            color: "#c1f8f1",
            backgroundColor: "#1a926e",
          },
        ]}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  listCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#3FBFA1",
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listIcon: {
    fontSize: 22,
    fontWeight: "600",
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  listSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  centeredState: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 42,
    color: "#21846a",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
  },
  emptyButton: {
    backgroundColor: "#1a9d7e",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 4,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },

  deletedButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
  },

  deletedButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },

});
