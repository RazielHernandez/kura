
import { useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useCollectionStore } from "../../../database/stores/collections/collectionStore";
import { CollectionCard } from "../../components/collections/CollectionCard";
import ScreenHeader from "../../components/common/ScreenHeader";
import ScreenContainer from "../../components/common/ScreenContainer";

export function CollectionsScreen() {
  const collections = useCollectionStore(
    (state) => state.collections
  );

  const isLoading = useCollectionStore(
    (state) => state.isLoading
  );

  const error = useCollectionStore(
    (state) => state.error
  );

  const loadCollections = useCollectionStore(
    (state) => state.loadCollections
  );

  useFocusEffect(
    useCallback(() => {
      loadCollections().catch(() => {
        // The store already handles and records the error.
      });
    }, [loadCollections])
  );

  const renderEmptyState = () => {
    if (isLoading && collections.length === 0) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.statusText}>
            Loading collections...
          </Text>
        </View>
      );
    }

    if (error && collections.length === 0) {
      return (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => loadCollections()}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>📦</Text>

        <Text style={styles.emptyTitle}>
          No collections yet
        </Text>

        <Text style={styles.statusText}>
          Create your first collection to get started.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/collections/new")}
        >
          <Text style={styles.primaryButtonText}>
            Create Collection
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <ScreenContainer scrollable={false}>
    {/* <View style={styles.container}> */}
      <FlatList
        data={collections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CollectionCard collection={item} />
        )}
        ListHeaderComponent={
          <ScreenHeader
            title="Collections"
            subtitle="Organize the things you love"
            onDeletedPress={() =>
              router.push("/collections/deleted")
            }
            onAddPress={() =>
              router.push("/collections/new")
            }
          />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    {/* </View> */}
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
  center: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  statusText: {
    marginTop: 12,
    color: "#64748B",
    textAlign: "center",
  },
  errorText: {
    color: "#DC2626",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    padding: 12,
  },
  retryText: {
    color: "#2563EB",
    fontWeight: "600",
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0F172A",
  },
  primaryButton: {
    marginTop: 24,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
