import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CustomList } from "../../../database/models/CustomList";
import { customListRepository } from "../../../database/repositories/CustomListRepository";
import { useCustomListStore } from "../../../database/stores/customLists/customListStore";
import ScreenContainer from "../../components/common/ScreenContainer";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ErrorState } from "../../components/common/ErrorState";
import DeletedCustomListCard from "../../components/customLists/DeletedCustomListCard";

export function DeletedCustomListsScreen() {
  const [lists, setLists] = useState<CustomList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const restoreCustomList = useCustomListStore(
    (state) => state.restoreCustomList
  );

  const permanentlyDeleteCustomList = useCustomListStore(
    (state) => state.permanentlyDeleteCustomList
  );

  const loadDeletedLists = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const deleted = await customListRepository.getDeletedOrdered();
      setLists(deleted);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load deleted custom lists."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeletedLists();
  }, [loadDeletedLists]);

  const handleRestore = (list: CustomList) => {
    Alert.alert(
      "Restore Custom List",
      `Restore "${list.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restore",
          onPress: async () => {
            setRestoringId(list.id);

            try {
              await restoreCustomList(list.id);
              await loadDeletedLists();
            } catch (error) {
                const message =
                    error instanceof Error
                    ? error.message
                    : "Something went wrong while restoring the list.";

                useCustomListStore.getState().clearError();

                Alert.alert(
                    "Unable to Restore Custom List",
                    message
                );
            } finally {
                setRestoringId(null);
            }
          },
        },
      ]
    );
  };

  const handlePermanentDelete = (list: CustomList) => {
    Alert.alert(
      "Permanently Delete Custom List",
      `Are you sure you want to permanently delete "${list.name}"?\n\nThis will permanently remove the list and its item associations. The items themselves will not be deleted. This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Permanently",
          style: "destructive",
          onPress: async () => {
            setDeletingId(list.id);

            try {
              await permanentlyDeleteCustomList(list.id);
              await loadDeletedLists();
            } catch (error) {
              Alert.alert(
                "Unable to Delete Custom List",
                error instanceof Error
                  ? error.message
                  : "Something went wrong while permanently deleting the list."
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const isBusy = restoringId !== null || deletingId !== null;

  return (
    <ScreenContainer>

      <ScreenHeader
        title="Deleted Custom Lists"
        subtitle="Manage your deleted custom lists"
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.statusText}>
            Loading deleted custom lists...
          </Text>
        </View>
      ) : error ? (
        <ErrorState
          title="Unable to load deleted custom lists"
          message={error}
          primaryActionLabel="Try again"
          onPrimaryAction={loadDeletedLists}
        />
      ) : lists.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🗑️</Text>
          <Text style={styles.emptyTitle}>No deleted custom lists</Text>
          <Text style={styles.statusText}>
            Custom lists you delete will appear here.
          </Text>
        </View>
      
      ) : (
        <View style={styles.list}>
          {lists.map((item) => (
            <DeletedCustomListCard
              key={item.id}
              list={item}
              isRestoring={restoringId === item.id}
              isDeleting={deletingId === item.id}
              isBusy={isBusy}
              onRestore={() => handleRestore(item)}
              onDelete={() => handlePermanentDelete(item)}
            />
          ))}
        </View>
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
  list: {
    paddingBottom: 12,
  },
});
