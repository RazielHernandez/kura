import { File } from "expo-file-system";
import Constants from "expo-constants";
import { strToU8, zipSync } from "fflate";

import { collectionExportDatabaseService } from "./CollectionExportDatabaseService";
import { BackupData, CollectionExportManifest } from "./BackupModels";

interface CollectionImageRow extends Record<string, unknown> {
  uri: string;
  thumbnailUri: string | null;
}

class CollectionExportArchiveService {
  async createCollectionArchive(
    collectionId: string
  ): Promise<Uint8Array> {
    const { databaseVersion, data } =
      await collectionExportDatabaseService.exportCollection(collectionId);

    const archiveFiles: Record<string, Uint8Array> = {};

    const imageRows = data.item_images as CollectionImageRow[];

    let originalCount = 0;
    let thumbnailCount = 0;

    const exportedImageRows: CollectionImageRow[] = [];

    for (const image of imageRows) {
      const originalFile = new File(image.uri);

      if (!originalFile.exists) {
        throw new Error(
          `Export failed: original image not found: ${image.uri}`
        );
      }

      const originalName = this.getFileName(image.uri);
      const originalPath = `images/originals/${originalName}`;

      archiveFiles[originalPath] = await originalFile.bytes();
      originalCount++;

      let thumbnailPath: string | null = null;

      if (image.thumbnailUri) {
        const thumbnailFile = new File(image.thumbnailUri);

        if (!thumbnailFile.exists) {
          throw new Error(
            `Export failed: thumbnail not found: ${image.thumbnailUri}`
          );
        }

        const thumbnailName = this.getFileName(image.thumbnailUri);
        thumbnailPath = `images/thumbnails/${thumbnailName}`;

        archiveFiles[thumbnailPath] = await thumbnailFile.bytes();
        thumbnailCount++;
      }

      exportedImageRows.push({
        ...image,
        uri: originalPath,
        thumbnailUri: thumbnailPath,
      });
    }

    const exportedData: BackupData = {
      ...data,
      item_images: exportedImageRows,
    };

    const collectionName =
      String(data.collections[0].name ?? "Collection");

    const manifest: CollectionExportManifest = {
      format: "kura-collection",
      formatVersion: 1,
      appVersion: Constants.expoConfig?.version ?? "unknown",
      createdAt: new Date().toISOString(),
      databaseVersion,
      collectionName,
      includedTables: Object.keys(exportedData),
      imageCount: {
        originals: originalCount,
        thumbnails: thumbnailCount,
      },
    };

    archiveFiles["manifest.json"] = strToU8(
      JSON.stringify(manifest, null, 2)
    );

    archiveFiles["data/collection.json"] = strToU8(
      JSON.stringify(exportedData)
    );

    return zipSync(archiveFiles, {
      level: 6,
    });
  }

  private getFileName(uri: string): string {
    const cleanUri = uri.split("?")[0].split("#")[0];
    const fileName = cleanUri.split("/").pop();

    if (!fileName || fileName === "." || fileName === "..") {
      throw new Error("Invalid image file path in collection export.");
    }

    return fileName;
  }
}

export const collectionExportArchiveService = new CollectionExportArchiveService();
