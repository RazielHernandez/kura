
import { databaseService } from "../DatabaseService";
import { imageStorageService } from "../services/ImageStorageService";

import { ImportedBackup } from "./BackupModels";
import { restoreImagesService } from "./RestoreImagesService";
import { restoreDatabaseService } from "./RestoreDatabaseService";

class RestoreBackupService {
  async restoreBackup(backup: ImportedBackup): Promise<void> {
    // Keep references to existing images until the database
    // replacement has completed successfully.
    const previousImages = await databaseService.query<{
      uri: string;
      thumbnailUri: string | null;
    }>(
      "SELECT uri, thumbnailUri FROM item_images"
    );

    const previousImageUris = new Set(
      previousImages.flatMap((image) =>
        [image.uri, image.thumbnailUri].filter(
          (uri): uri is string => typeof uri === "string" && uri.length > 0
        )
      )
    );

    // Restore images first, using new filenames.
    const restoredImages =
      await restoreImagesService.restoreImages(backup);

    try {
      // Replace the database with the restored records.
      await restoreDatabaseService.replaceDatabase(
        restoredImages.data,
        backup.manifest.databaseVersion
      );
    } catch (error) {
      // Database replacement failed. Remove the newly created files.
      await restoreImagesService.deleteCreatedImages(
        restoredImages.createdUris
      );

      throw error;
    }

    // Database replacement succeeded. Old images are no longer needed.
    for (const uri of previousImageUris) {
      try {
        await imageStorageService.deleteManagedImageFile(uri);
      } catch (error) {
        console.warn(
          "Could not remove previous image:",
          uri,
          error
        );
      }
    }
  }
}

export const restoreBackupService = new RestoreBackupService();