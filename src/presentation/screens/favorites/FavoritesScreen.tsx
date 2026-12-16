
import { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useFavoritesStore } from "../../../database/stores/favorites/favoritesStore";
import FavoriteItemRow from "../../components/favorites/FavoriteItemRow";
import ScreenContainer from "../../components/common/ScreenContainer";
import ScreenHeader from "../../components/common/ScreenHeader";

export function FavoritesScreen() {
  const items = useFavoritesStore((state) => state.items);
  const isLoading = useFavoritesStore((state) => state.isLoading);
  const error = useFavoritesStore((state) => state.error);
  const loadFavorites = useFavoritesStore(
    (state) => state.loadFavorites
  );

  useFocusEffect(
    useCallback(() => {
      loadFavorites().catch(() => {
        // The store already handles and records the error.
      });
    }, [loadFavorites])
  );

  const renderEmptyState = () => {
    if (isLoading && items.length === 0) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.statusText}>
            Loading your favorites...
          </Text>
        </View>
      );
    }

    if (error && items.length === 0) {
      return (
        <View style={styles.center}>
          <Ionicons
            name="alert-circle-outline"
            size={42}
            color="#DC2626"
          />

          <Text style={styles.errorTitle}>
            Unable to load favorites
          </Text>

          <Text style={styles.statusText}>{error}</Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => loadFavorites()}
          >
            <Text style={styles.primaryButtonText}>
              Try again
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name="star-outline"
            size={34}
            color="#F59E0B"
          />
        </View>

        <Text style={styles.emptyTitle}>
          No favorites yet
        </Text>

        <Text style={styles.emptyDescription}>
          Mark items as favorites to find them quickly here.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/collections")}
        >
          <Text style={styles.primaryButtonText}>
            Explore Collections
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FavoriteItemRow item={item} />
        )}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Favorites"
              subtitle="Your favorite items from all collections"
              showBackButton
              onBackPress={() => router.back()}
            />

            {error && items.length > 0 && (
              <Pressable
                style={styles.errorBanner}
                onPress={() => loadFavorites()}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#DC2626"
                />

                <Text style={styles.errorBannerText}>
                  Couldn't refresh favorites. Tap to retry.
                </Text>
              </Pressable>
            )}

            {items.length > 0 && (
              <Text style={styles.resultCount}>
                {items.length}{" "}
                {items.length === 1 ? "item" : "items"}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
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
  resultCount: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 14,
  },
  emptyState: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 45,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
  },
  statusText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 21,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#DC2626",
    marginTop: 14,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
    gap: 9,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: "#B91C1C",
  },
  primaryButton: {
    marginTop: 18,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
