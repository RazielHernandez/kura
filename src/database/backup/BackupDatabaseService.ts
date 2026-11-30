import { databaseService } from "../DatabaseService";
import { BackupData } from "./BackupModels";

class BackupDatabaseService {
  async exportDatabase(): Promise<{
    databaseVersion: number;
    data: BackupData;
  }> {
    const db = databaseService.connection;

    const versionResult = await db.getFirstAsync<{
      user_version: number;
    }>("PRAGMA user_version;");

    const databaseVersion =
      versionResult?.user_version ?? 0;

    const [
      collections,
      items,
      collection_fields,
      item_values,
      item_images,
      tags,
      item_tags,
      item_notes,
      custom_lists,
      list_items,
      item_history,
      app_settings,
      collection_deletions,
    ] = await Promise.all([
      databaseService.query<BackupData["collections"] extends (infer T)[] ? T : never>(
        "SELECT * FROM collections"
      ),
      databaseService.query<BackupData["items"] extends (infer T)[] ? T : never>(
        "SELECT * FROM items"
      ),
      databaseService.query<BackupData["collection_fields"] extends (infer T)[] ? T : never>(
        "SELECT * FROM collection_fields"
      ),
      databaseService.query<BackupData["item_values"] extends (infer T)[] ? T : never>(
        "SELECT * FROM item_values"
      ),
      databaseService.query<BackupData["item_images"] extends (infer T)[] ? T : never>(
        "SELECT * FROM item_images"
      ),
      databaseService.query<BackupData["tags"] extends (infer T)[] ? T : never>(
        "SELECT * FROM tags"
      ),
      databaseService.query<BackupData["item_tags"] extends (infer T)[] ? T : never>(
        "SELECT * FROM item_tags"
      ),
      databaseService.query<BackupData["item_notes"] extends (infer T)[] ? T : never>(
        "SELECT * FROM item_notes"
      ),
      databaseService.query<BackupData["custom_lists"] extends (infer T)[] ? T : never>(
        "SELECT * FROM custom_lists"
      ),
      databaseService.query<BackupData["list_items"] extends (infer T)[] ? T : never>(
        "SELECT * FROM list_items"
      ),
      databaseService.query<BackupData["item_history"] extends (infer T)[] ? T : never>(
        "SELECT * FROM item_history"
      ),
      databaseService.query<BackupData["app_settings"] extends (infer T)[] ? T : never>(
        "SELECT * FROM app_settings"
      ),
      databaseService.query<BackupData["collection_deletions"] extends (infer T)[] ? T : never>(
        "SELECT * FROM collection_deletions"
      ),
    ]);

    return {
      databaseVersion,
      data: {
        collections,
        items,
        collection_fields,
        item_values,
        item_images,
        tags,
        item_tags,
        item_notes,
        custom_lists,
        list_items,
        item_history,
        app_settings,
        collection_deletions,
      },
    };
  }
}

export const backupDatabaseService = new BackupDatabaseService();