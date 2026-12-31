import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useSearchStore } from "../../../database/stores/search/SearchStore";

import ScreenHeader from "../../components/common/ScreenHeader"
import SearchBar from "../../components/search/SearchBar";
import ScreenContainer from "../../components/common/ScreenContainer";
import SearchItemResult from "../../components/search/SearchItemResult";
import SearchCollectionResult from "../../components/search/SearchCollectionResult";
import { ErrorState } from "../../components/common/ErrorState";

export function SearchScreen() {
  const query = useSearchStore((state) => state.query);
  const results = useSearchStore((state) => state.results);
  const isLoading = useSearchStore((state) => state.isLoading);
  const error = useSearchStore((state) => state.error);

  const setQuery = useSearchStore((state) => state.setQuery);
  const search = useSearchStore((state) => state.search);

  const [isDebouncing, setIsDebouncing] = useState(false);

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);

    const timeout = setTimeout(() => {
      setIsDebouncing(false);
      search(normalizedQuery);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, search]);

  const hasResults = results.collections.length > 0 || results.items.length > 0;

  const handleOpenCollection = (collectionId: string) => {
    router.push(`/collections/${collectionId}`);
  };

  const handleOpenItem = (
    collectionId: string,
    itemId: string
  ) => {
    router.push(`/collections/${collectionId}/items/${itemId}`);
  };

  return (

    <ScreenContainer>

      <ScreenHeader 
          title="Search"
          subtitle="Find collections, items, tags and notes." 
          icon="search-outline"
        />

      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search your collections..."
      />

      {!query.trim() ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Ionicons
              name="search-outline"
              size={34}
              color="#188175"
            />
          </View>

          <Text style={styles.emptyTitle}>
            Search your items
          </Text>

          <Text style={styles.emptyDescription}>
            Search by item name, description, custom field,
            tag or note.
          </Text>
        </View>
      ) : isDebouncing || isLoading ? (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.statusText}>Searching...</Text>
        </View>
      ) : error ? (
        <ErrorState 
          title="Unable to search"
          message={error}
          primaryActionLabel="Try again"
          onPrimaryAction={() => search(query)}
          secondaryActionLabel="Clear search"
          onSecondaryAction={() => setQuery("")}
        />
      ) : !hasResults ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Ionicons
              name="file-tray-outline"
              size={34}
              color="#64748B"
            />
          </View>

          <Text style={styles.emptyTitle}>
            No results found
          </Text>

          <Text style={styles.emptyDescription}>
            Try another search term.
          </Text>
        </View>
      ) : (
        <>

          {results.collections.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Collections
                </Text>

                <Text style={styles.count}>
                  {results.collections.length}
                </Text>
              </View>

              {results.collections.map((collection) => (
                <SearchCollectionResult
                  key={collection.collectionId}
                  collection={collection}
                  onPress={() =>
                    handleOpenCollection(collection.collectionId)
                  }
                />
              ))}
            </View>
          )}

          {results.items.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Items found
                </Text>

                <Text style={styles.count}>
                  {results.items.length}
                </Text>
              </View>

              {results.items.map((item) => (
                <SearchItemResult
                  key={item.itemId}
                  item={item}
                  onPress={() =>
                    handleOpenItem(item.collectionId, item.itemId)
                  }
                />
              ))}
            </View>
          )}
        </>
      )}

    </ScreenContainer>
  );
}


const styles = StyleSheet.create({
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A",
  },
  count: {
    fontSize: 18,
    fontWeight: "600",
    color: "#389e88",
    backgroundColor: "rgba(37, 99, 235, 0.06)",
    borderColor: "rgba(37, 99, 235, 0.10)",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    minHeight: 300,
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "rgba(37, 99, 235, 0.06)",
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(37, 99, 235, 0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  emptyDescription: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
  },
  statusContainer: {
    flex: 1,
    minHeight: 260,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  statusText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 10,
  },
});
