import { useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { repairItemThumbnailsWorkflow } from "../../../database/usecases/workflow/images/RepairItemThumbnailsWorkflow";
import { validateItemImagesWorkflow } from "../../../database/usecases/workflow/images/ValidateItemImagesWorkflow";
import { clearAllDataWorkflow } from "../../../database/usecases/workflow/settings/ClearAllDataWorkflow";
import { resetAllStores } from "../../../database/stores/settings/resetAllStores";
import { backupFileService } from "../../../database/backup/BackupFileService";
import { backupImportService } from "../../../database/backup/BackupImportService";
import { restoreBackupService } from "../../../database/backup/RestoreBackupService";
import { ImportedBackup } from "../../../database/backup/BackupModels";

import { importCollectionWorkflow } from "../../../database/usecases/workflow/collections/ImportCollectionWorkflow";
import { ImportedCollectionArchive } from "../../../database/backup/CollectionImportService";
import { CollectionImportError } from "../../../database/backup/CollectionImportError";
import ScreenHeader from "../../../presentation/components/common/ScreenHeader";
import ScreenContainer from "../../components/common/ScreenContainer";

export default function SettingsScreen() {
  const [isRepairing, setIsRepairing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  const [isSelectingBackup, setIsSelectingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<ImportedBackup | null>(null);

  const [isSelectingCollection, setIsSelectingCollection] = useState(false);
  const [isImportingCollection, setIsImportingCollection] = useState(false);

  const [selectedCollectionArchive, setSelectedCollectionArchive] =
    useState<ImportedCollectionArchive | null>(null);

  const handleRepairThumbnails = async () => {
    try {
      setIsRepairing(true);

      const result = await repairItemThumbnailsWorkflow.execute();

      console.log("Thumbnail repair completed:", result);

      Alert.alert(
        "Thumbnail Repair",
        `Repaired: ${result.repaired}\n` +
          `Skipped: ${result.skipped}\n` +
          `Failed: ${result.failed}`
      );
    } catch (error) {
      Alert.alert(
        "Thumbnail Repair",
        error instanceof Error ? error.message : "Unable to repair thumbnails."
      );
    } finally {
      setIsRepairing(false);
    }
  };

  const handleSelectCollectionImport = async () => {
    if (
      isSelectingCollection ||
      isImportingCollection ||
      isRestoring ||
      isBackingUp ||
      isDeleting
    ) {
      return;
    }

    try {
      setIsSelectingCollection(true);

      const archive = await importCollectionWorkflow.selectArchive();

      if (!archive) {
        return;
      }

      setSelectedCollectionArchive(archive);
    } catch (error) {
      console.error("Collection import selection failed:", error);

      Alert.alert(
        "Invalid Collection Export",
        error instanceof Error
          ? error.message
          : "Unable to read the selected collection export."
      );
    } finally {
      setIsSelectingCollection(false);
    }
  };

  const performImportCollection = async () => {
    if (!selectedCollectionArchive || isImportingCollection) return;

    try {
      setIsImportingCollection(true);

      const collection = await importCollectionWorkflow.execute(
        selectedCollectionArchive
      );

      resetAllStores();

      setSelectedCollectionArchive(null);

      Alert.alert(
        "Collection Imported",
        `"${collection.name}" was successfully imported into Kura.`
      );
   } catch (error) {
      const { title, message } =
        getCollectionImportErrorMessage(error);

      if (
        error instanceof CollectionImportError &&
        error.code === "DUPLICATE_COLLECTION_NAME"
      ) {
        console.warn("Collection import prevented:", message);
      } else {
        console.error("Collection import failed:", error);
      }

      Alert.alert(title, message);
    } finally {
      setIsImportingCollection(false);
    }
  };

  const getCollectionImportErrorMessage = (
    error: unknown
  ): { title: string; message: string } => {
    if (!(error instanceof CollectionImportError)) {
      return {
        title: "Import Failed",
        message: "An unexpected error occurred while importing the collection.",
      };
    }

    switch (error.code) {
      case "DUPLICATE_COLLECTION_NAME":
        return {
          title: "Collection Already Exists",
          message:
            "A collection with this name already exists. Rename the existing collection or change the name in the export before importing.",
        };

      case "DATABASE_CONSTRAINT":
        return {
          title: "Import Conflict",
          message:
            "Some imported data conflicts with existing data. No changes were made.",
        };

      case "IMAGE_IMPORT_FAILED":
        return {
          title: "Image Import Failed",
          message:
            "Kura couldn't import the collection's images. Please check your available storage and try again.",
        };

      case "INVALID_COLLECTION_DATA":
        return {
          title: "Invalid Collection Export",
          message:
            "The selected export contains invalid or unsupported collection data.",
        };

      default:
        return {
          title: "Import Failed",
          message:
            "An unexpected error occurred while importing the collection.",
        };
    }
  };

  const handleImportCollection = () => {
    if (!selectedCollectionArchive || isImportingCollection) return;

    Alert.alert(
      "Import Collection?",
      `A new collection named "${selectedCollectionArchive.manifest.collectionName}" will be created.\n\nExisting collections and their data will not be replaced.\n\nContinue?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Import Collection",
          onPress: () => {
            void performImportCollection();
          },
        },
      ]
    );
  };

  const handleValidateImages = async () => {
    try {
      const result = await validateItemImagesWorkflow.execute();

      console.log("Image integrity validation:", result);

      Alert.alert(
        "Image Integrity",
        `Valid images: ${result.valid}\n` +
          `Missing originals: ${result.missingOriginal}\n` +
          `Skipped: ${result.skipped}\n` +
          `Failed: ${result.failed}`
      );
    } catch (error) {
      Alert.alert(
        "Image Integrity",
        error instanceof Error ? error.message : "Unable to validate images."
      );
    }
  };

  const performDeleteAllData = async () => {
    try {
      setIsDeleting(true);

      const result = await clearAllDataWorkflow.execute();

      // Clear all in-memory Zustand state after database deletion.
      resetAllStores();

      console.log("Delete all data completed:", result);

      if (result.failedFiles > 0) {
        Alert.alert(
          "Data Cleared With Warnings",
          "Your database data was deleted, but some image files could not be removed.\n\n" +
            `Deleted files: ${result.deletedFiles}\n` +
            `Failed files: ${result.failedFiles}\n\n` +
            "Remaining files can be cleaned up later."
        );
      } else {
        Alert.alert(
          "All Data Deleted",
          "All collections, items, notes, tags, history, lists, and managed images have been deleted."
        );
      }
    } catch (error) {
      console.error("Delete all data failed:", error);

      Alert.alert(
        "Unable to Delete Data",
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting your data."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteAllData = () => {
    if (isDeleting) return;

    Alert.alert(
      "Delete All Data?",
      "This action is permanent and cannot be undone.\n\n" +
        "All collections, items, custom fields, notes, tags, history, custom lists, and managed images will be deleted.\n\n" +
        "Your database structure and migrations will remain intact.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: () => {
            void performDeleteAllData();
          },
        },
      ]
    );
  };

  const handleCreateBackup = async () => {
    if (isBackingUp) return;

    try {
      setIsBackingUp(true);

      await backupFileService.createAndShareBackup();

      console.log("Backup sharing completed.");
    } catch (error) {
      console.error("Backup creation failed:", error);

      Alert.alert(
        "Backup Failed",
        error instanceof Error
          ? error.message
          : "Unable to create your backup."
      );
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleSelectBackup = async () => {
    if (isSelectingBackup || isRestoring || isBackingUp || isDeleting) {
      return;
    }

    try {
      setIsSelectingBackup(true);

      const backup =
        await backupImportService.selectAndValidateBackup();

      if (!backup) {
        return;
      }

      setSelectedBackup(backup);

    } catch (error) {
      console.error("Backup selection failed:", error);

      Alert.alert(
        "Invalid Backup",
        error instanceof Error
          ? error.message
          : "Unable to read the selected backup."
      );
    } finally {
      setIsSelectingBackup(false);
    }
  };

  const performRestoreBackup = async () => {
    if (!selectedBackup || isRestoring) return;

    try {
      setIsRestoring(true);

      await restoreBackupService.restoreBackup(selectedBackup);

      // Refresh all in-memory Zustand stores.
      resetAllStores();

      setSelectedBackup(null);

      Alert.alert(
        "Restore Completed",
        "Your Kura backup has been successfully restored."
      );
    } catch (error) {
      console.error("Backup restoration failed:", error);

      Alert.alert(
        "Restore Failed",
        error instanceof Error
          ? error.message
          : "Unable to restore your backup."
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const handleRestoreBackup = () => {
    if (!selectedBackup || isRestoring) return;

    Alert.alert(
      "Replace All Existing Data?",
      "Restoring this backup will replace all your current collections, items, custom lists, notes, tags, settings, and images.\n\nThis action cannot be undone.\n\nMake sure you have a backup of your current data before continuing.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Restore Backup",
          style: "destructive",
          onPress: () => {
            void performRestoreBackup();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>

    
    {/* <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      > */}

        <ScreenHeader 
          title="Settings"
          subtitle="Your personal collection space" />
      
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Image Storage</Text>

          <Text style={styles.description}>
            Repair missing thumbnails for your saved item images.
          </Text>

          {isRepairing ? (
            <View style={styles.loading}>
              <ActivityIndicator />
              <Text>Repairing thumbnails...</Text>
            </View>
          ) : (
            <Pressable
              style={styles.restoreButton}
              onPress={handleRepairThumbnails}
              accessibilityRole="button"
            >
              <Text style={styles.restoreButtonText}>
                Repair Image Thumbnails
              </Text>
            </Pressable>
          )}

          <Pressable
            style={styles.restoreButton}
            onPress={handleValidateImages}
            accessibilityRole="button"
          >
            <Text style={styles.restoreButtonText}>
              Check Image Integrity
            </Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Recovery</Text>

          <Text style={styles.description}>
            Restore deleted custom lists or permanently remove them from your device.
          </Text>

          <Pressable
            style={styles.navigationButton}
            onPress={() => router.push("/custom-lists/deleted")}
            accessibilityRole="button"
          >
            <Text style={styles.navigationButtonText}>
              Deleted Custom Lists
            </Text>

            <Text style={styles.navigationArrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backup & Restore</Text>

          <Text style={styles.description}>
            Create a backup of your collections, items, custom lists,
            notes, tags, and images. Save it somewhere safe so you
            can restore your data later.
          </Text>

          {isBackingUp ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#2563EB" />
              <Text>Creating backup...</Text>
            </View>
          ) : (
            <Pressable
              style={styles.backupButton}
              onPress={handleCreateBackup}
              accessibilityRole="button"
            >
              <Text style={styles.backupButtonText}>
                Create & Share Backup
              </Text>
            </Pressable>
          )}

          <View style={styles.separator} />

          <Text style={styles.description}>
            Restore your collections, items, custom lists, and images
            from a previously created Kura backup.
          </Text>

          {isSelectingBackup || isRestoring ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#2563EB" />
              <Text>
                {isSelectingBackup
                  ? "Reading backup..."
                  : "Restoring your data..."}
              </Text>
            </View>
          ) : (
            <Pressable
              style={styles.restoreButton}
              onPress={handleSelectBackup}
              accessibilityRole="button"
            >
              <Text style={styles.restoreButtonText}>
                Select Backup to Restore
              </Text>
            </Pressable>
          )}

          {selectedBackup && (
            <View style={styles.backupPreview}>
              <Text style={styles.previewTitle}>
                Backup Selected
              </Text>

              <Text style={styles.previewText}>
                Created: {new Date(
                  selectedBackup.manifest.createdAt
                ).toLocaleString()}
              </Text>

              <Text style={styles.previewText}>
                App version: {selectedBackup.manifest.appVersion}
              </Text>

              <Text style={styles.previewText}>
                Database version: {selectedBackup.manifest.databaseVersion}
              </Text>

              <Text style={styles.previewText}>
                Collections: {selectedBackup.data.collections.length}
              </Text>

              <Text style={styles.previewText}>
                Items: {selectedBackup.data.items.length}
              </Text>

              <Text style={styles.previewText}>
                Images: {selectedBackup.manifest.imageCount.originals}
              </Text>

              <Pressable
                style={styles.restoreConfirmButton}
                onPress={handleRestoreBackup}
                accessibilityRole="button"
              >
                <Text style={styles.restoreConfirmButtonText}>
                  Restore This Backup
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelRestoreButton}
                onPress={() => setSelectedBackup(null)}
                accessibilityRole="button"
              >
                <Text style={styles.cancelRestoreButtonText}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          )}
          
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Import Collection</Text>

          <Text style={styles.description}>
            Import a collection from a Kura export file. The collection and its
            related data will be added without replacing your existing collections.
          </Text>

          <Pressable
            style={[
              styles.backupButton,
              (isSelectingCollection ||
                isImportingCollection ||
                isRestoring ||
                isBackingUp ||
                isDeleting) &&
                styles.disabledButton,
            ]}
            onPress={handleSelectCollectionImport}
            disabled={
              isSelectingCollection ||
              isImportingCollection ||
              isRestoring ||
              isBackingUp ||
              isDeleting
            }
          >
            {isSelectingCollection ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.backupButtonText}>
                Select Collection Export
              </Text>
            )}
          </Pressable>

          {selectedCollectionArchive && (
            <View style={styles.backupPreview}>
              <Text style={styles.previewTitle}>
                Collection Preview
              </Text>

              <Text style={styles.previewText}>
                Name: {selectedCollectionArchive.manifest.collectionName}
              </Text>

              <Text style={styles.previewText}>
                Items: {selectedCollectionArchive.data.items.length}
              </Text>

              <Text style={styles.previewText}>
                Custom fields:{" "}
                {selectedCollectionArchive.data.collection_fields.length}
              </Text>

              <Text style={styles.previewText}>
                Tags: {selectedCollectionArchive.data.tags.length}
              </Text>

              <Text style={styles.previewText}>
                Images: {selectedCollectionArchive.manifest.imageCount.originals}
              </Text>

              <Pressable
                style={[
                  styles.restoreConfirmButton,
                  isImportingCollection && styles.disabledButton,
                ]}
                onPress={handleImportCollection}
                disabled={isImportingCollection}
              >
                {isImportingCollection ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.restoreConfirmButtonText}>
                    Import Collection
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={styles.cancelRestoreButton}
                onPress={() => setSelectedCollectionArchive(null)}
                disabled={isImportingCollection}
              >
                <Text style={styles.cancelRestoreButtonText}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>

          <Text style={styles.description}>
            Permanently delete all application data stored on this device.
            This includes collections, items, notes, tags, history, and images.
          </Text>

          {isDeleting ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#DC2626" />
              <Text style={styles.dangerText}>
                Deleting all data...
              </Text>
            </View>
          ) : (
            <Pressable
              style={styles.deleteButton}
              onPress={handleDeleteAllData}
              accessibilityRole="button"
            >
              <Text style={styles.deleteButtonText}>
                Delete All Data
              </Text>
            </Pressable>
          )}
        </View>

      {/* </ScrollView>
    </SafeAreaView> */}

    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  // screen: {
  //   flex: 1,
  //   backgroundColor: "#F8FAFC",
  // },
  // content: {
  //   paddingHorizontal: 24,
  //   paddingVertical: 24,
  // },
  // scrollView: {
  //   flex: 1,
  // },
  section: {
    backgroundColor: "#FFFFFF",
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  loading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dangerSection: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    gap: 12,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#B91C1C",
  },
  dangerText: {
    color: "#B91C1C",
  },
  deleteButton: {
    backgroundColor: "#DC2626",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  navigationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },

  navigationButtonText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
  },

  navigationArrow: {
    color: "#64748B",
    fontSize: 24,
  },

  backupButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },

  backupButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  restoreButton: {
    backgroundColor: "#E0E7FF",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },

  restoreButtonText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
  },

  backupPreview: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    padding: 14,
    gap: 8,
  },

  previewTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },

  previewText: {
    fontSize: 14,
    color: "#475569",
  },

  restoreConfirmButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },

  restoreConfirmButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  cancelRestoreButton: {
    paddingVertical: 10,
    alignItems: "center",
  },

  cancelRestoreButtonText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
  },

  separator: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },

  disabledButton: {
    opacity: 0.5,
  },
});
