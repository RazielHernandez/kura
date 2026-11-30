import { File } from "expo-file-system";
import * as DocumentPicker from "expo-document-picker";
import { strFromU8, unzipSync } from "fflate";

import {
  BackupArchive,
  BackupData,
  BackupManifest,
  ImportedBackup,
} from "./BackupModels";

const REQUIRED_TABLES = [
  "collections",
  "items",
  "collection_fields",
  "item_values",
  "item_images",
  "tags",
  "item_tags",
  "item_notes",
  "custom_lists",
  "list_items",
  "item_history",
  "app_settings",
  "collection_deletions",
] as const;

class BackupImportService {
  async selectAndValidateBackup(): Promise<ImportedBackup | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/zip", "application/x-zip-compressed"],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) {
      return null;
    }

    const selectedFile = new File(result.assets[0].uri);

    if (!selectedFile.exists) {
      throw new Error("Selected backup file does not exist.");
    }

    const zipBytes = await selectedFile.bytes();

    let files: Record<string, Uint8Array>;

    try {
      files = unzipSync(zipBytes);
    } catch {
      throw new Error("The selected file is not a valid ZIP archive.");
    }

    const manifestBytes = files["manifest.json"];
    const dataBytes = files["data/backup.json"];

    if (!manifestBytes || !dataBytes) {
      throw new Error(
        "Invalid Kura backup: required files are missing."
      );
    }

    let manifest: BackupManifest;
    let data: BackupData;

    try {
      manifest = JSON.parse(
        strFromU8(manifestBytes)
      ) as BackupManifest;

      data = JSON.parse(
        strFromU8(dataBytes)
      ) as BackupData;
    } catch {
      throw new Error(
        "The backup contains invalid JSON data."
      );
    }

    this.validateManifest(manifest);
    this.validateData(data, manifest, files);

    return {
        manifest,
        data,
        files,
    };
  }

  private validateManifest(
    manifest: BackupManifest
  ): void {
    if (!manifest || manifest.format !== "kura-backup") {
      throw new Error("This is not a Kura backup.");
    }

    if (manifest.formatVersion !== 1) {
      throw new Error(
        `Unsupported backup format version: ${manifest.formatVersion}`
      );
    }

    if (
      !Number.isInteger(manifest.databaseVersion) ||
      manifest.databaseVersion < 1
    ) {
      throw new Error("Invalid database version in backup.");
    }

    if (
      !Array.isArray(manifest.includedTables) ||
      !manifest.includedTables.every(
        (table) => typeof table === "string"
      )
    ) {
      throw new Error("Invalid table information in backup.");
    }

    if (
      !manifest.imageCount ||
      !Number.isInteger(manifest.imageCount.originals) ||
      !Number.isInteger(manifest.imageCount.thumbnails) ||
      manifest.imageCount.originals < 0 ||
      manifest.imageCount.thumbnails < 0
    ) {
      throw new Error("Invalid image information in backup.");
    }
  }

  private validateData(
    data: BackupData,
    manifest: BackupManifest,
    files: Record<string, Uint8Array>
  ): void {
    if (!data || typeof data !== "object") {
      throw new Error("Backup database data is missing.");
    }

    for (const table of REQUIRED_TABLES) {
      if (!Array.isArray(data[table])) {
        throw new Error(
          `Backup is missing valid data for table: ${table}`
        );
      }

      if (!manifest.includedTables.includes(table)) {
        throw new Error(
          `Backup manifest does not include table: ${table}`
        );
      }
    }

    const imageRows = data.item_images as Array<{
      uri: string;
      thumbnailUri: string | null;
    }>;

    let originalCount = 0;
    let thumbnailCount = 0;

    for (const image of imageRows) {
      if (
        !image ||
        typeof image.uri !== "string" ||
        !this.isSafeArchivePath(image.uri, "images/originals/")
      ) {
        throw new Error("Backup contains an invalid original image path.");
      }

      if (!files[image.uri]) {
        throw new Error(
          `Backup is missing an original image: ${image.uri}`
        );
      }

      originalCount++;

      if (image.thumbnailUri !== null) {
        if (
          typeof image.thumbnailUri !== "string" ||
          !this.isSafeArchivePath(
            image.thumbnailUri,
            "images/thumbnails/"
          )
        ) {
          throw new Error("Backup contains an invalid thumbnail path.");
        }

        if (!files[image.thumbnailUri]) {
          throw new Error(
            `Backup is missing a thumbnail: ${image.thumbnailUri}`
          );
        }

        thumbnailCount++;
      }
    }

    if (
      originalCount !== manifest.imageCount.originals ||
      thumbnailCount !== manifest.imageCount.thumbnails
    ) {
      throw new Error(
        "Backup image counts do not match the manifest."
      );
    }
  }

  private isSafeArchivePath(
    path: string,
    expectedDirectory: string
  ): boolean {
    if (!path.startsWith(expectedDirectory)) {
      return false;
    }

    const fileName = path.slice(expectedDirectory.length);

    return (
      fileName.length > 0 &&
      !fileName.includes("/") &&
      !fileName.includes("\\") &&
      !fileName.includes("..")
    );
  }
}

export const backupImportService = new BackupImportService();
