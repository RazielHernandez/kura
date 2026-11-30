import * as SQLite from "expo-sqlite";

import { databaseService } from "../DatabaseService";
import { BackupData } from "./BackupModels";
import { backupMigrationService } from "./BackupMigrationService";

const DELETE_ORDER = [
  "item_tags",
  "list_items",
  "item_history",
  "item_notes",
  "item_images",
  "item_values",
  "collection_deletions",
  "tags",
  "collection_fields",
  "items",
  "custom_lists",
  "collections",
  "app_settings",
] as const;

const INSERT_ORDER = [
  "collections",
  "custom_lists",
  "collection_fields",
  "items",
  "tags",
  "item_values",
  "item_images",
  "item_notes",
  "item_tags",
  "list_items",
  "item_history",
  "collection_deletions",
  "app_settings",
] as const;

const TABLE_COLUMNS = {
  collections: [
    "id", "name", "icon", "color", "description",
    "sortOrder", "createdAt", "updatedAt", "deletedAt",
  ],
  items: [
    "id", "collectionId", "name", "description", "favorite",
    "createdAt", "updatedAt", "deletedAt",
  ],
  collection_fields: [
    "id", "collectionId", "name", "fieldType", "required",
    "sortOrder", "createdAt", "updatedAt", "deletedAt",
  ],
  item_values: [
    "id", "itemId", "fieldId", "value",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_images: [
    "id", "itemId", "uri", "thumbnailUri", "sortOrder",
    "createdAt", "updatedAt", "deletedAt",
  ],
  tags: [
    "id", "collectionId", "name", "color",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_tags: ["itemId", "tagId"],
  item_notes: [
    "id", "itemId", "content",
    "createdAt", "updatedAt", "deletedAt",
  ],
  custom_lists: [
    "id", "name", "icon", "color",
    "createdAt", "updatedAt", "deletedAt",
  ],
  list_items: ["listId", "itemId", "addedAt"],
  item_history: [
    "id", "itemId", "type", "description", "createdAt",
  ],
  app_settings: ["key", "value"],
  collection_deletions: [
    "id", "collectionId", "deletedAt", "restoredAt",
    "collectionFieldIds", "itemIds", "itemValueIds",
    "itemImageIds", "itemNoteIds", "tagIds",
  ],
} satisfies Record<keyof BackupData, readonly string[]>;

class RestoreDatabaseService {
  async replaceDatabase(
    data: BackupData,
    backupVersion: number
  ): Promise<void> {
    const currentVersion = await this.getDatabaseVersion();

    const migratedData = backupMigrationService.migrate(
        data,
        backupVersion,
        currentVersion
    );

    for (const table of INSERT_ORDER) {
      if (!Array.isArray(data[table])) {
        throw new Error(`Invalid backup data for table: ${table}`);
      }
    }

    await databaseService.transaction(async () => {
      // Remove existing records, children before parents.
      for (const table of DELETE_ORDER) {
        await databaseService.execute(`DELETE FROM ${table}`);
      }

      // Restore records, parents before children.
      for (const table of INSERT_ORDER) {
        await this.insertRows(table, migratedData[table]);
      }
    });
  }

  private async getDatabaseVersion(): Promise<number> {
    const result = await databaseService.queryFirst<{
      user_version: number;
    }>("PRAGMA user_version;");

    return result?.user_version ?? 0;
  }

  private async insertRows(
    table: keyof BackupData,
    rows: Record<string, unknown>[]
  ): Promise<void> {
    const columns = TABLE_COLUMNS[table];

    if (rows.length === 0) {
      return;
    }

    const placeholders = columns.map(() => "?").join(", ");

    const sql = `
      INSERT INTO ${table} (${columns.join(", ")})
      VALUES (${placeholders})
    `;

    for (const row of rows) {
      const values = columns.map(
        (column) => row[column] ?? null
      ) as SQLite.SQLiteBindValue[];

      await databaseService.execute(sql, values);
    }
  }
}

export const restoreDatabaseService = new RestoreDatabaseService();
