import * as SQLite from "expo-sqlite";

import { databaseService } from "../DatabaseService";
import { BackupData } from "./BackupModels";

const INSERT_ORDER = [
  "collections",
  "collection_fields",
  "items",
  "tags",
  "item_values",
  "item_images",
  "item_notes",
  "item_tags",
  "item_history",
  "collection_deletions",
] as const;

const TABLE_COLUMNS = {
  collections: [
    "id", "name", "icon", "color", "description",
    "sortOrder", "createdAt", "updatedAt", "deletedAt",
  ],
  collection_fields: [
    "id", "collectionId", "name", "fieldType", "required",
    "sortOrder", "createdAt", "updatedAt", "deletedAt",
  ],
  items: [
    "id", "collectionId", "name", "description", "favorite",
    "createdAt", "updatedAt", "deletedAt",
  ],
  tags: [
    "id", "collectionId", "name", "color",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_values: [
    "id", "itemId", "fieldId", "value",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_images: [
    "id", "itemId", "uri", "thumbnailUri", "sortOrder",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_notes: [
    "id", "itemId", "content",
    "createdAt", "updatedAt", "deletedAt",
  ],
  item_tags: ["itemId", "tagId"],
  item_history: [
    "id", "itemId", "type", "description", "createdAt",
  ],
  collection_deletions: [
    "id", "collectionId", "deletedAt", "restoredAt",
    "collectionFieldIds", "itemIds", "itemValueIds",
    "itemImageIds", "itemNoteIds", "tagIds",
  ],
} satisfies Partial<
  Record<keyof BackupData, readonly string[]>
>;

class CollectionImportDatabaseService {
  async importCollection(data: BackupData): Promise<void> {
    for (const table of INSERT_ORDER) {
      if (!Array.isArray(data[table])) {
        throw new Error(
          `Invalid collection import data for table: ${table}`
        );
      }
    }

    if (data.collections.length !== 1) {
      throw new Error(
        "A collection import must contain exactly one collection."
      );
    }

    await databaseService.transaction(async () => {
      for (const table of INSERT_ORDER) {
        await this.insertRows(table, data[table]);
      }
    });
  }

  private async insertRows(
    table: (typeof INSERT_ORDER)[number],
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

export const collectionImportDatabaseService = new CollectionImportDatabaseService();
