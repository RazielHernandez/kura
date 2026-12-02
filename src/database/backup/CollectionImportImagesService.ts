import { BackupData } from "./BackupModels";
import { ImportedCollectionArchive } from "./CollectionImportService";
import { imageStorageService } from "../services/ImageStorageService";
import { CollectionImportError } from "./CollectionImportError";

interface ImportedImages {
  data: BackupData;
  createdUris: string[];
}

interface ImageRow extends Record<string, unknown> {
  uri: string;
  thumbnailUri: string | null;
}

class CollectionImportImagesService {
  async importImages(
    archive: ImportedCollectionArchive
  ): Promise<ImportedImages> {
    const importedData: BackupData = {
      ...archive.data,
      item_images: archive.data.item_images.map((image) => ({
        ...image,
      })),
    };

    const imageRows = importedData.item_images as ImageRow[];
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

        const originalBytes = archive.files[originalPath];

        if (!originalBytes) {
          throw new Error(
            `Original image is missing from collection export: ${originalPath}`
          );
        }

        const thumbnailBytes = thumbnailPath
          ? archive.files[thumbnailPath] ?? null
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
        data: importedData,
        createdUris,
      };
    } catch (error) {
        await this.deleteCreatedImages(createdUris);

        console.error("Collection image import failed:", error);

        throw new CollectionImportError(
            "IMAGE_IMPORT_FAILED",
            "Kura couldn't import the collection's images."
        );
    }
  }

  async deleteCreatedImages(uris: string[]): Promise<void> {
    for (const uri of uris) {
      try {
        await imageStorageService.deleteManagedImageFile(uri);
      } catch (error) {
        console.error(
          "Failed to clean up imported collection image:",
          uri,
          error
        );
      }
    }
  }
}

export const collectionImportImagesService = new CollectionImportImagesService();
