
import { collectionImportService } from "../../../backup/CollectionImportService";
import { collectionImportImagesService } from "../../../backup/CollectionImportImagesService";
import { collectionImportDataService } from "../../../backup/CollectionImportDataService";
import { collectionImportDatabaseService } from "../../../backup/CollectionImportDatabaseService";

import { Collection } from "../../../models/Collection";
import { ImportedCollectionArchive } from "../../../backup/CollectionImportService";
import { CollectionImportError } from "../../../backup/CollectionImportError";

export class ImportCollectionWorkflow {
  async selectArchive(): Promise<ImportedCollectionArchive | null> {
    return collectionImportService.selectAndValidateCollection();
  }

  async execute(
    archive: ImportedCollectionArchive
  ): Promise<Collection> {
    const importedImages =
        await collectionImportImagesService.importImages(archive);

    try {
        const preparedData =
        collectionImportDataService.prepareImportedData(
            importedImages.data
        );

        await collectionImportDatabaseService.importCollection(
        preparedData
        );

        return preparedData.collections[0] as unknown as Collection;
    } catch (error) {
        try {
        await collectionImportImagesService.deleteCreatedImages(
            importedImages.createdUris
        );
        } catch (cleanupError) {
        console.error(
            "Failed to clean up imported collection images:",
            cleanupError
        );
        }

        if (error instanceof CollectionImportError) {
        throw error;
        }

        throw new CollectionImportError(
        "INVALID_COLLECTION_DATA",
        "The collection data could not be prepared or imported."
        );
    }
  }
}

export const importCollectionWorkflow = new ImportCollectionWorkflow();
