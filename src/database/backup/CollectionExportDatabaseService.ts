import { databaseService } from "../DatabaseService";
import { BackupData } from "./BackupModels";

type BackupRow<K extends keyof BackupData> =
  BackupData[K] extends (infer T)[] ? T : never;

class CollectionExportDatabaseService {
  async exportCollection(collectionId: string): Promise<{
    databaseVersion: number;
    data: BackupData;
  }> {
    const db = databaseService.connection;

    const versionResult = await db.getFirstAsync<{
      user_version: number;
    }>("PRAGMA user_version;");

    const databaseVersion = versionResult?.user_version ?? 0;

   const collection = await databaseService.queryFirst<
        BackupRow<"collections">
    >(
        "SELECT * FROM collections WHERE id = ?",
        [collectionId]
    );

    if (!collection) {
        throw new Error("Collection not found");
    }

    const [
      items,
      collection_fields,
      item_values,
      item_images,
      tags,
      item_tags,
      item_notes,
      item_history,
      collection_deletions,
    ] = await Promise.all([
      databaseService.query<
        BackupRow<"items">
        >(
        "SELECT * FROM items WHERE collectionId = ?",
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"collection_fields">
        >(
        "SELECT * FROM collection_fields WHERE collectionId = ?",
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"item_values">
        >(
        `SELECT iv.*
         FROM item_values iv
         INNER JOIN items i ON i.id = iv.itemId
         WHERE i.collectionId = ?`,
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"item_images">
        >(
        `SELECT img.*
         FROM item_images img
         INNER JOIN items i ON i.id = img.itemId
         WHERE i.collectionId = ?`,
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"tags">
        >(
        "SELECT * FROM tags WHERE collectionId = ?",
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"item_tags">
        >(
        `SELECT it.*
         FROM item_tags it
         INNER JOIN items i ON i.id = it.itemId
         INNER JOIN tags t ON t.id = it.tagId
         WHERE i.collectionId = ?`,
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"item_notes">
        >(
        `SELECT n.*
         FROM item_notes n
         INNER JOIN items i ON i.id = n.itemId
         WHERE i.collectionId = ?`,
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"item_history">
        >(
        `SELECT h.*
         FROM item_history h
         INNER JOIN items i ON i.id = h.itemId
         WHERE i.collectionId = ?`,
        [collectionId]
      ),
      databaseService.query<
        BackupRow<"collection_deletions">
        >(
        "SELECT * FROM collection_deletions WHERE collectionId = ?",
        [collectionId]
      ),
    ]);

    return {
      databaseVersion,
      data: {
        collections: [collection],
        items,
        collection_fields,
        item_values,
        item_images,
        tags,
        item_tags,
        item_notes,
        custom_lists: [],
        list_items: [],
        item_history,
        app_settings: [],
        collection_deletions,
      },
    };
  }
}

export const collectionExportDatabaseService = new CollectionExportDatabaseService();
