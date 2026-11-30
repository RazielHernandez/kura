import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { backupArchiveService } from "./BackupArchiveService";

class BackupFileService {

  async testBackup(): Promise<void> {
    const uri = await this.saveBackup();

    console.log("Kura backup created:", uri);

    await this.shareBackup(uri);
  }

  async saveBackup(): Promise<string> {
    const archive =
      await backupArchiveService.createBackupArchive();

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    const fileName = `kura-backup-${timestamp}.zip`;

    const backupFile = new File(Paths.cache, fileName);

    backupFile.create({
      intermediates: true,
      overwrite: true,
    });

    backupFile.write(archive);

    if (!backupFile.exists) {
      throw new Error("Backup file could not be created.");
    }

    return backupFile.uri;
  }

  async shareBackup(uri: string): Promise<void> {
    const available = await Sharing.isAvailableAsync();

    if (!available) {
      throw new Error(
        "Sharing is not available on this device."
      );
    }

    await Sharing.shareAsync(uri, {
      mimeType: "application/zip",
      UTI: "public.zip",
      dialogTitle: "Save Kura Backup",
    });
  }

  async createAndShareBackup(): Promise<void> {
    const uri = await this.saveBackup();

    await this.shareBackup(uri);
  }
}

export const backupFileService = new BackupFileService();