import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { collectionExportArchiveService } from "./CollectionExportArchiveService";

class CollectionExportFileService {
  async saveCollectionExport(collectionId: string): Promise<string> {
    const archive =
      await collectionExportArchiveService.createCollectionArchive(
        collectionId
      );

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    const fileName = `kura-collection-export-${timestamp}.zip`;

    const exportFile = new File(Paths.cache, fileName);

    exportFile.create({
      intermediates: true,
      overwrite: true,
    });

    exportFile.write(archive);

    if (!exportFile.exists) {
      throw new Error("Collection export file could not be created.");
    }

    return exportFile.uri;
  }

  async shareCollectionExport(uri: string): Promise<void> {
    const available = await Sharing.isAvailableAsync();

    if (!available) {
      throw new Error("Sharing is not available on this device.");
    }

    await Sharing.shareAsync(uri, {
      mimeType: "application/zip",
      UTI: "public.zip",
      dialogTitle: "Export Kura Collection",
    });
  }

  async createAndShareCollectionExport(
    collectionId: string
  ): Promise<void> {
    const uri = await this.saveCollectionExport(collectionId);

    await this.shareCollectionExport(uri);
  }
}

export const collectionExportFileService = new CollectionExportFileService();
