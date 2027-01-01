
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { Collection } from "../../../database/models/Collection";
import { collectionRepository } from "../../../database/repositories/CollectionRepository";
import { useCollectionStore } from "../../../database/stores/collections/collectionStore";

import ScreenContainer from "../../components/common/ScreenContainer";
import { DetailScreenHeader } from "../../components/common/DetailScreenHeader";
import { ErrorState } from "../../components/common/ErrorState";
import DeletedItemCard from "../../components/common/DeletedItemCard";

export function DeletedCollectionsScreen() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const permanentlyDeleteCollection = useCollectionStore(
    (state) => state.permanentlyDeleteCollection
  );

  const restoreCollection = useCollectionStore(
    (state) => state.restoreCollection
  );

  const isBusy = restoringId !== null || deletingId !== null;

  const loadDeletedCollections = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const deleted =
        await collectionRepository.getDeletedOrdered();

      setCollections(deleted);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load deleted collections."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeletedCollections();
  }, [loadDeletedCollections]);

  const handleRestore = (collection: Collection) => {
    Alert.alert(
      "Restore Collection",
      `Restore "${collection.name}" and its deleted items?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Restore",
          onPress: async () => {
            setRestoringId(collection.id);

            try {
              await restoreCollection(collection.id);
              await loadDeletedCollections();
            } catch (error) {
              Alert.alert(
                "Unable to Restore Collection",
                error instanceof Error
                  ? error.message
                  : "Something went wrong while restoring the collection."
              );
            } finally {
              setRestoringId(null);
            }
          },
        },
      ]
    );
  };

  const handlePermanentDelete = (collection: Collection) => {
    Alert.alert(
      "Permanently Delete Collection",
      `Are you sure you want to permanently delete "${collection.name}"?\n\nAll its items, custom fields, notes, tags, history, and images will be permanently deleted. This action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete Permanently",
          style: "destructive",
          onPress: async () => {
            setDeletingId(collection.id);

            try {
              await permanentlyDeleteCollection(collection.id);
              await loadDeletedCollections();
            } catch (error) {
              Alert.alert(
                "Unable to Delete Collection",
                error instanceof Error
                  ? error.message
                  : "Something went wrong while permanently deleting the collection."
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer scrollable={false}>
      <DetailScreenHeader
        onBack={() => router.back()}
        title="Deleted Collections"
        backgroundColor="#e8f6f100"
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.statusText}>
            Loading deleted collections...
          </Text>
        </View>
      ) : error ? (
        <ErrorState
          title="Unable to load deleted collections"
          message={error}
          primaryActionLabel="Try again"
          onPrimaryAction={loadDeletedCollections}
        />
      ) : collections.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🗑️</Text>

          <Text style={styles.emptyTitle}>
            No deleted collections
          </Text>

          <Text style={styles.statusText}>
            Collections you delete will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={collections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
          <DeletedItemCard
            name={item.name}
            icon={item.icon ?? "📦"}
            description={item.description}
            isRestoring={restoringId === item.id}
            isDeleting={deletingId === item.id}
            isBusy={isBusy}
            onRestore={() => handleRestore(item)}
            onDelete={() => handlePermanentDelete(item)}
          />
        )}
        />
      )}
    </ScreenContainer>
  );
}


const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },

  statusText: {
    marginTop: 12,
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0F172A",
    textAlign: "center",
  },

  list: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },

  collectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#3FBFA1",
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  collectionInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  collectionIcon: {
    fontSize: 28,
  },

  collectionDetails: {
    flex: 1,
  },

  collectionName: {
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
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButton: {
    backgroundColor: "#DC2626",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
  },

  disabledButton: {
    opacity: 0.5,
  },
});
