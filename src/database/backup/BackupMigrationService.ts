import { BackupData } from "./BackupModels";

class BackupMigrationService {
  migrate(
    data: BackupData,
    backupVersion: number,
    currentVersion: number
  ): BackupData {
    if (backupVersion > currentVersion) {
      throw new Error(
        `This backup was created with a newer database version (${backupVersion}). Update Kura before restoring it.`
      );
    }

    let migratedData = data;
    let version = backupVersion;

    while (version < currentVersion) {
      switch (version) {
        // Future example:
        // case 1:
        //   migratedData = this.migrateV1ToV2(migratedData);
        //   break;

        default:
          throw new Error(
            `No backup migration exists from database version ${version} to ${version + 1}.`
          );
      }

      version++;
    }

    return migratedData;
  }
}

export const backupMigrationService = new BackupMigrationService();
