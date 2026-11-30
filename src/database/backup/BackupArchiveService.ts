import { File } from "expo-file-system";
import Constants from "expo-constants";
import { strToU8, zipSync } from "fflate";

import { backupDatabaseService } from "./BackupDatabaseService";
import {
  BackupArchive,
  BackupManifest,
} from "./BackupModels";

interface BackupImageRow extends Record<string, unknown> {
  uri: string;
  thumbnailUri: string | null;
}

class BackupArchiveService {
  async createBackupArchive(): Promise<Uint8Array> {
    const { databaseVersion, data } =
      await backupDatabaseService.exportDatabase();

    const archiveFiles: Record<string, Uint8Array> = {};

    const imageRows =
      data.item_images as BackupImageRow[];

    let originalCount = 0;
    let thumbnailCount = 0;

    const exportedImageRows: BackupImageRow[] = [];

    for (const image of imageRows) {
      const originalFile = new File(image.uri);

      if (!originalFile.exists) {
        throw new Error(
          `Backup failed: original image not found: ${image.uri}`
        );
      }

      const originalName = this.getFileName(image.uri);
      const originalPath = `images/originals/${originalName}`;

      archiveFiles[originalPath] =
        await originalFile.bytes();

      originalCount++;

      let thumbnailPath: string | null = null;

      if (image.thumbnailUri) {
        const thumbnailFile = new File(image.thumbnailUri);

        if (!thumbnailFile.exists) {
          throw new Error(
            `Backup failed: thumbnail not found: ${image.thumbnailUri}`
          );
        }

        const thumbnailName =
          this.getFileName(image.thumbnailUri);

        thumbnailPath =
          `images/thumbnails/${thumbnailName}`;

        archiveFiles[thumbnailPath] =
          await thumbnailFile.bytes();

        thumbnailCount++;
      }

      exportedImageRows.push({
        ...image,
        uri: originalPath,
        thumbnailUri: thumbnailPath,
      });
    }

    const exportedData = {
      ...data,
      item_images: exportedImageRows,
    };

    const manifest: BackupManifest = {
      format: "kura-backup",
      formatVersion: 1,
      appVersion:
        Constants.expoConfig?.version ?? "unknown",
      createdAt: new Date().toISOString(),
      databaseVersion,
      includedTables: Object.keys(data),
      imageCount: {
        originals: originalCount,
        thumbnails: thumbnailCount,
      },
    };

    const backup: BackupArchive = {
      manifest,
      data: exportedData,
    };

    archiveFiles["manifest.json"] = strToU8(
      JSON.stringify(manifest, null, 2)
    );

    archiveFiles["data/backup.json"] = strToU8(
      JSON.stringify(backup.data)
    );

    return zipSync(archiveFiles, {
      level: 6,
    });
  }

  private getFileName(uri: string): string {
    const cleanUri = uri.split("?")[0].split("#")[0];
    const fileName = cleanUri.split("/").pop();

    if (!fileName || fileName === "." || fileName === "..") {
      throw new Error("Invalid image file path in backup.");
    }

    return fileName;
  }
}

export const backupArchiveService = new BackupArchiveService();