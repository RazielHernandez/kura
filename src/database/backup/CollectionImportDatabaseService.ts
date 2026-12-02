import * as SQLite from "expo-sqlite";

import { databaseService } from "../DatabaseService";
import { BackupData } from "./BackupModels";
import { CollectionImportError } from "./CollectionImportError";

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
        throw new CollectionImportError(
            "INVALID_COLLECTION_DATA",
            `Invalid collection import data for table: ${table}`
        );
        }
    }

    if (data.collections.length !== 1) {
        throw new CollectionImportError(
        "INVALID_COLLECTION_DATA",
        "A collection import must contain exactly one collection."
        );
    }

    try {
        await databaseService.transaction(async () => {
        for (const table of INSERT_ORDER) {
            await this.insertRows(table, data[table]);
        }
        });
    } catch (error) {
        const message =
        error instanceof Error ? error.message : String(error);

        if (message.includes("idx_collections_active_name")) {
        throw new CollectionImportError(
            "DUPLICATE_COLLECTION_NAME",
            "A collection with this name already exists."
        );
        }

        if (/SQLITE_CONSTRAINT|constraint failed/i.test(message)) {
        throw new CollectionImportError(
            "DATABASE_CONSTRAINT",
            "Some imported data conflicts with existing data. No changes were made."
        );
        }

        throw new CollectionImportError(
        "UNKNOWN",
        "An unexpected database error occurred while importing the collection."
        );
    }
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
