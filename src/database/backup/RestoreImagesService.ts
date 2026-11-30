import { BackupData, ImportedBackup } from "./BackupModels";
import { imageStorageService } from "../services/ImageStorageService";

interface RestoredImages {
  data: BackupData;
  createdUris: string[];
}

interface BackupImageRow extends Record<string, unknown> {
  uri: string;
  thumbnailUri: string | null;
}

class RestoreImagesService {
  async restoreImages(
    backup: ImportedBackup
  ): Promise<RestoredImages> {
    const restoredData: BackupData = {
      ...backup.data,
      item_images: backup.data.item_images.map((image) => ({
        ...image,
      })),
    };

    const imageRows = restoredData.item_images as BackupImageRow[];
    const createdUris: string[] = [];

    try {
      for (const image of imageRows) {
        const originalPath = image.uri;
        const thumbnailPath = image.thumbnailUri;

        if (typeof originalPath !== "string" || !originalPath) {
          throw new Error("Invalid original image path.");
        }

        if (
          thumbnailPath !== null &&
          typeof thumbnailPath !== "string"
        ) {
          throw new Error("Invalid thumbnail image path.");
        }

        const originalBytes = backup.files[originalPath];

        if (!originalBytes) {
          throw new Error(
            `Original image is missing from backup: ${originalPath}`
          );
        }

        const thumbnailBytes = thumbnailPath
          ? backup.files[thumbnailPath] ?? null
          : null;

        const extension =
          originalPath.split("/").pop()?.split(".").pop() ?? "jpg";

        const storedImage = await imageStorageService.importImage(
          originalBytes,
          thumbnailBytes,
          extension
        );

        image.uri = storedImage.uri;
        image.thumbnailUri = storedImage.thumbnailUri;

        createdUris.push(
          storedImage.uri,
          storedImage.thumbnailUri
        );
      }

      return {
        data: restoredData,
        createdUris,
      };
    } catch (error) {
      await this.deleteCreatedImages(createdUris);
      throw error;
    }
  }

  async deleteCreatedImages(uris: string[]): Promise<void> {
    for (const uri of uris) {
      try {
        await imageStorageService.deleteManagedImageFile(uri);
      } catch (error) {
        console.error(
          "Failed to clean up restored image:",
          uri,
          error
        );
      }
    }
  }
}

export const restoreImagesService = new RestoreImagesService();
