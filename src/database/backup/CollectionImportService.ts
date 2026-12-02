import { File } from "expo-file-system";
import * as DocumentPicker from "expo-document-picker";
import { strFromU8, unzipSync } from "fflate";
import { databaseService } from "../DatabaseService";
import { backupMigrationService } from "./BackupMigrationService";

import {
  BackupData,
  CollectionExportManifest,
} from "./BackupModels";

export interface ImportedCollectionArchive {
  manifest: CollectionExportManifest;
  data: BackupData;
  files: Record<string, Uint8Array>;
}

const REQUIRED_COLLECTION_TABLES = [
  "collections",
  "items",
  "collection_fields",
  "item_values",
  "item_images",
  "tags",
  "item_tags",
  "item_notes",
  "item_history",
  "collection_deletions",
] as const;

const EXCLUDED_TABLES = [
  "custom_lists",
  "list_items",
  "app_settings",
] as const;

class CollectionImportService {
  async selectAndValidateCollection(): Promise<ImportedCollectionArchive | null> {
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
      throw new Error("Selected collection file does not exist.");
    }

    const zipBytes = await selectedFile.bytes();

    let files: Record<string, Uint8Array>;

    try {
      files = unzipSync(zipBytes);
    } catch {
      throw new Error("The selected file is not a valid ZIP archive.");
    }

    const manifestBytes = files["manifest.json"];
    const dataBytes = files["data/collection.json"];

    if (!manifestBytes || !dataBytes) {
      throw new Error(
        "Invalid Kura collection export: required files are missing."
      );
    }

    let manifest: CollectionExportManifest;
    let data: BackupData;

    try {
      manifest = JSON.parse(
        strFromU8(manifestBytes)
      ) as CollectionExportManifest;

      data = JSON.parse(
        strFromU8(dataBytes)
      ) as BackupData;
    } catch {
      throw new Error(
        "The collection archive contains invalid JSON data."
      );
    }

    this.validateManifest(manifest);
    this.validateData(data, manifest, files);

    // Check compatibility with the installed database version.
    const versionResult = await databaseService.connection.getFirstAsync<{
    user_version: number;
    }>("PRAGMA user_version;");

    const currentVersion = versionResult?.user_version ?? 0;

    const migratedData = backupMigrationService.migrate(
    data,
    manifest.databaseVersion,
    currentVersion
    );

    return {
    manifest,
    data: migratedData,
    files,
    };
  }

  private validateManifest(
    manifest: CollectionExportManifest
  ): void {
    if (!manifest || manifest.format !== "kura-collection") {
      throw new Error(
        "This is not a Kura collection export."
      );
    }

    if (manifest.formatVersion !== 1) {
      throw new Error(
        `Unsupported collection export format version: ${manifest.formatVersion}`
      );
    }

    if (
      !Number.isInteger(manifest.databaseVersion) ||
      manifest.databaseVersion < 1
    ) {
      throw new Error(
        "Invalid database version in collection export."
      );
    }

    if (
      typeof manifest.collectionName !== "string" ||
      manifest.collectionName.trim().length === 0
    ) {
      throw new Error(
        "Invalid collection name in export manifest."
      );
    }

    if (
      !Array.isArray(manifest.includedTables) ||
      !manifest.includedTables.every(
        (table) => typeof table === "string"
      )
    ) {
      throw new Error(
        "Invalid table information in collection export."
      );
    }

    for (const table of REQUIRED_COLLECTION_TABLES) {
      if (!manifest.includedTables.includes(table)) {
        throw new Error(
          `Collection export manifest is missing table: ${table}`
        );
      }
    }

    if (
      !manifest.imageCount ||
      !Number.isInteger(manifest.imageCount.originals) ||
      !Number.isInteger(manifest.imageCount.thumbnails) ||
      manifest.imageCount.originals < 0 ||
      manifest.imageCount.thumbnails < 0
    ) {
      throw new Error(
        "Invalid image information in collection export."
      );
    }
  }

  private validateData(
    data: BackupData,
    manifest: CollectionExportManifest,
    files: Record<string, Uint8Array>
  ): void {
    if (!data || typeof data !== "object") {
      throw new Error(
        "Collection database data is missing."
      );
    }

    for (const table of REQUIRED_COLLECTION_TABLES) {
      if (!Array.isArray(data[table])) {
        throw new Error(
          `Collection export is missing valid data for table: ${table}`
        );
      }
    }

    for (const table of EXCLUDED_TABLES) {
      if (!Array.isArray(data[table]) || data[table].length !== 0) {
        throw new Error(
          `Collection export must not contain data for table: ${table}`
        );
      }
    }

    if (data.collections.length !== 1) {
      throw new Error(
        "A collection export must contain exactly one collection."
      );
    }

    const collectionName = data.collections[0].name;

    if (
      typeof collectionName !== "string" ||
      collectionName !== manifest.collectionName
    ) {
      throw new Error(
        "Collection name does not match the export manifest."
      );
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
        !this.isSafeArchivePath(
          image.uri,
          "images/originals/"
        )
      ) {
        throw new Error(
          "Collection export contains an invalid original image path."
        );
      }

      if (!files[image.uri]) {
        throw new Error(
          `Collection export is missing an original image: ${image.uri}`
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
          throw new Error(
            "Collection export contains an invalid thumbnail path."
          );
        }

        if (!files[image.thumbnailUri]) {
          throw new Error(
            `Collection export is missing a thumbnail: ${image.thumbnailUri}`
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
        "Collection export image counts do not match the manifest."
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

export const collectionImportService = new CollectionImportService();
