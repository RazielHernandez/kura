import React, { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useCollectionDetailsStore } from "../../../database/stores/collections/CollectionDetailsStore";
import { useCollectionStore } from "../../../database/stores/collections/collectionStore";
import { collectionExportFileService } from "../../../database/backup/CollectionExportFileService";

import { CollectionFieldsSheet } from "../../components/collections/CollectionFieldsSheet";
import { ErrorState } from "../../components/common/ErrorState";
import { DetailScreenHeader } from "../../components/common/DetailScreenHeader";
import { FloatingActionBar } from "../../components/common/FloatingActionBar";
import { withOpacity } from "../../../utils/colorUtils";
import ScreenContainer from "../../components/common/ScreenContainer";

interface CollectionDetailsScreenProps {
  collectionId: string;
}

export function CollectionDetailsScreen({
  collectionId,
}: CollectionDetailsScreenProps) {
  const collection = useCollectionDetailsStore(
    (state) => state.collection
  );

  const fields = useCollectionDetailsStore(
    (state) => state.fields
  );

  const items = useCollectionDetailsStore(
    (state) => state.items
  );

  const isLoading = useCollectionDetailsStore(
    (state) => state.isLoading
  );

  const error = useCollectionDetailsStore(
    (state) => state.error
  );

  const loadDetails = useCollectionDetailsStore(
    (state) => state.loadDetails
  );

  const clearDetails = useCollectionDetailsStore(
    (state) => state.clearDetails
  );

  const deleteCollection = useCollectionStore(
    (state) => state.deleteCollection
  );

  const clearStoreError = useCollectionStore(
    (state) => state.clearError
  );

  const [isExporting, setIsExporting] = useState(false);
  const [fieldsSheetVisible, setFieldsSheetVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadDetails(collectionId);
    }, [collectionId])
  );

  const handleDeleteCollection = () => {
    Alert.alert(
      "Delete Collection",
      `Are you sure you want to delete "${collection?.name}"?\n\nThe collection and its items will be moved to Deleted Collections. You can restore them later.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            clearStoreError();

            try {
              await deleteCollection(collectionId);

              clearDetails();
              router.back();
            } catch (error) {
              Alert.alert(
                "Unable to Delete Collection",
                error instanceof Error
                  ? error.message
                  : "Something went wrong while deleting the collection."
              );
            }
          },
        },
      ]
    );
  };

  const handleExportCollection = async () => {
    try {
      setIsExporting(true);

      await collectionExportFileService.createAndShareCollectionExport(
        collectionId
      );
    } catch (error) {
      Alert.alert(
        "Unable to Export Collection",
        error instanceof Error
          ? error.message
          : "Something went wrong while exporting the collection."
      );
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.statusText}>Loading collection...</Text>
      </View>
    );
  }

  if (error || !collection) {
    return (
      <ErrorState
        title="Unable to load collection"
        message={error ?? "Collection not found."}
        icon="folder-open-outline"
        primaryActionLabel="Retry"
        onPrimaryAction={() => loadDetails(collectionId)}
        secondaryActionLabel="Go back"
        onSecondaryAction={() => router.back()}
      />
    );
  }

  const color = collection.color ?? "#2563EB";

  return (
    <ScreenContainer scrollable={false}>
      {/* <View style={styles.container}> */}
        <DetailScreenHeader
          onBack={() => router.back()}
          title="Collection Details"
          backgroundColor="#F8FAFC"
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Collection header */}
          <View style={styles.collectionHeader}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: withOpacity(color, 0.12) },
              ]}
            >
              <Text style={styles.icon}>
                {collection.icon ?? "📦"}
              </Text>
            </View>

            <Text style={styles.title}>{collection.name}</Text>

            {collection.description ? (
              <Text style={styles.description}>
                {collection.description}
              </Text>
            ) : null}

            {/* Collection actions */}
            <View style={styles.collectionActions}>
              <Pressable
                style={[
                  styles.collectionActionButton,
                  {
                    backgroundColor: withOpacity(color, 0.12),
                    borderColor: withOpacity(color, 0.25),
                  },
                ]}
                onPress={() => setFieldsSheetVisible(true)}
              >
                <Ionicons
                  name="options-outline"
                  size={18}
                  color={color}
                />

                <Text
                  style={[styles.collectionActionText, { color }]}
                  numberOfLines={1}
                >
                  Fields ({fields.length})
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.tagsButton,
                  {
                    backgroundColor: withOpacity(color, 0.12),
                    borderColor: withOpacity(color, 0.25),
                  },
                ]}
                onPress={() =>
                  router.push(`/collections/${collectionId}/tags`)
                }
              >
                <Ionicons
                  name="pricetags-outline"
                  size={18}
                  color={color}
                />

                <Text style={[styles.tagsButtonText, { color }]}>
                  Manage tags
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Items section */}
          <View style={styles.itemsSection}>
            <View style={styles.itemsHeader}>
              <Text style={styles.sectionTitle}>
                Items ({items.length})
              </Text>

              <View style={styles.itemsActions}>
                <Pressable
                  onPress={() =>
                    router.push(
                      `/collections/${collectionId}/deleted-items`
                    )
                  }
                >
                  <Text style={styles.deletedItemsText}>
                    Deleted
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    router.push(
                      `/collections/${collectionId}/items/new`
                    )
                  }
                >
                  <Text style={styles.addItemText}>
                    + Add Item
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.itemsCard}>
              {items.length === 0 ? (
                <View style={styles.emptyItems}>
                  <Ionicons
                    name="cube-outline"
                    size={32}
                    color="#94A3B8"
                  />

                  <Text style={styles.emptyItemsText}>
                    No items yet
                  </Text>

                  <Text style={styles.emptyItemsDescription}>
                    Start adding items to this collection.
                  </Text>
                </View>
              ) : (
                items.map((item, index) => (
                  <Pressable
                    key={item.id}
                    onPress={() =>
                      router.push(
                        `/collections/${collectionId}/items/${item.id}`
                      )
                    }
                  >
                    <View
                      style={[
                        styles.itemCard,
                        index === items.length - 1 &&
                          styles.lastItemCard,
                      ]}
                    >
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName}>
                          {item.name}
                        </Text>

                        {item.description ? (
                          <Text style={styles.itemDescription}>
                            {item.description}
                          </Text>
                        ) : null}
                      </View>

                      {item.favorite && (
                        <Text style={styles.favoriteIcon}>★</Text>
                      )}
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          </View>
        </ScrollView>

        <FloatingActionBar
          position="bottom-right"
          orientation="vertical"
          actions={[
            {
              icon: "trash-outline",
              accessibilityLabel: "Delete collection",
              color: "#DC2626",
              backgroundColor: "#FEF2F2",
              onPress: handleDeleteCollection,
            },
            {
              icon: "share-outline",
              accessibilityLabel: "Export collection",
              onPress: handleExportCollection,
              loading: isExporting,
              disabled: isExporting,
            },
            {
              icon: "create-outline",
              accessibilityLabel: "Edit collection",
              onPress: () =>
                router.push(`/collections/${collectionId}/edit`),
            },
            {
              icon: "add-outline",
              accessibilityLabel: "Add item",
              color: "#EFF6FF",
              backgroundColor: "#2563EB",
              onPress: () =>
                router.push(
                  `/collections/${collectionId}/items/new`
                )
            },
            
          ]}
        />

        <CollectionFieldsSheet
          visible={fieldsSheetVisible}
          fields={fields}
          collectionColor={color}
          onClose={() => setFieldsSheetVisible(false)}
        />
      {/* </View> */}
    </ScreenContainer>
    
  );
}


const styles = StyleSheet.create({

  content: {
    padding: 24,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },

  statusText: {
    marginTop: 12,
    textAlign: "center",
    color: "#64748B",
  },

  collectionHeader: {
    alignItems: "center",
    paddingVertical: 12,
    marginBottom: 12,
  },

  iconContainer: {
    width: 84,
    height: 84,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  icon: {
    fontSize: 40,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },

  description: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
    textAlign: "center",
  },

  collectionActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 20,
    width: "100%",
  },

  collectionActionButton: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1,
  },

  collectionActionText: {
    fontSize: 13,
    fontWeight: "600",
  },

  tagsButton: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  tagsButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },

  itemsSection: {
    marginTop: 14,
  },

  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginHorizontal: 14,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A",
  },

  itemsActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  deletedItemsText: {
    color: "#64748B",
    fontWeight: "600",
  },

  addItemText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  itemsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  emptyItems: {
    padding: 28,
    alignItems: "center",
  },

  emptyItemsText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginTop: 12,
  },

  emptyItemsDescription: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 6,
    textAlign: "center",
  },

  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  lastItemCard: {
    borderBottomWidth: 0,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },

  itemDescription: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },

  favoriteIcon: {
    fontSize: 20,
    color: "#F59E0B",
    marginLeft: 12,
  },
});
