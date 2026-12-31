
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
import { Ionicons } from "@expo/vector-icons";
import ScreenHeader from "../../components/common/ScreenHeader";
import ScreenContainer from "../../components/common/ScreenContainer";
import { FloatingActionBar } from "../../components/common/FloatingActionBar";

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
      <FlatList
        data={collections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CollectionCard collection={item} />
        )}
        ListHeaderComponent={
          <>
            <ScreenHeader
              title="Collections"
              subtitle="Organize the things you love into collections"
              icon="albums-outline"
            />

            {!isLoading && !error && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Collections ({collections.length})
                </Text>

                <Pressable
                  style={styles.deletedButton}
                  onPress={() => router.push("/collections/deleted")}
                  accessibilityRole="button"
                  accessibilityLabel="View deleted collections"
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
        backgroundColor="#2aa57e5a"
        actions={[
          {
            icon: "add-outline",
            accessibilityLabel: "Create new collection",
            onPress: () => router.push("/collections/new"),
            color: "#effffa",
            backgroundColor: "#1ea489",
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
