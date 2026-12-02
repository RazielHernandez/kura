import { BackupData } from "./BackupModels";
import { generateId } from "../utils/UUID";
import { now } from "../utils/DateUtils";

type DataRow = Record<string, unknown>;

class CollectionImportDataService {
  prepareImportedData(data: BackupData): BackupData {
    const importedAt = now();

    const idMaps = {
      collections: this.createIdMap(data.collections),
      items: this.createIdMap(data.items),
      collection_fields: this.createIdMap(data.collection_fields),
      item_values: this.createIdMap(data.item_values),
      item_images: this.createIdMap(data.item_images),
      tags: this.createIdMap(data.tags),
      item_notes: this.createIdMap(data.item_notes),
      item_history: this.createIdMap(data.item_history),
      collection_deletions: this.createIdMap(data.collection_deletions),
    };

    const remap = (
      value: unknown,
      map: Map<string, string>,
      label: string
    ): string => {
      if (typeof value !== "string") {
        throw new Error(`Invalid ${label} reference in collection export.`);
      }

      const newId = map.get(value);

      if (!newId) {
        throw new Error(`Missing ${label} reference in collection export.`);
      }

      return newId;
    };

    const importedData: BackupData = {
      ...data,

      collections: data.collections.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.collections, "collection"),
        deletedAt: null,
      })),

      items: data.items.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.items, "item"),
        collectionId: remap(
          row.collectionId,
          idMaps.collections,
          "collection"
        ),
      })),

      collection_fields: data.collection_fields.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.collection_fields, "field"),
        collectionId: remap(
          row.collectionId,
          idMaps.collections,
          "collection"
        ),
      })),

      item_values: data.item_values.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.item_values, "item value"),
        itemId: remap(row.itemId, idMaps.items, "item"),
        fieldId: remap(
          row.fieldId,
          idMaps.collection_fields,
          "field"
        ),
      })),

      item_images: data.item_images.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.item_images, "image"),
        itemId: remap(row.itemId, idMaps.items, "item"),
      })),

      tags: data.tags.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.tags, "tag"),
        collectionId: remap(
          row.collectionId,
          idMaps.collections,
          "collection"
        ),
      })),

      item_tags: data.item_tags.map((row) => ({
        ...row,
        itemId: remap(row.itemId, idMaps.items, "item"),
        tagId: remap(row.tagId, idMaps.tags, "tag"),
      })),

      item_notes: data.item_notes.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.item_notes, "note"),
        itemId: remap(row.itemId, idMaps.items, "item"),
      })),

      item_history: data.item_history.map((row) => ({
        ...row,
        id: remap(row.id, idMaps.item_history, "history"),
        itemId: remap(row.itemId, idMaps.items, "item"),
      })),

      collection_deletions: data.collection_deletions.map((row) => ({
        ...row,
        id: remap(
          row.id,
          idMaps.collection_deletions,
          "collection deletion"
        ),
        collectionId: remap(
          row.collectionId,
          idMaps.collections,
          "collection"
        ),
        restoredAt: row.restoredAt ?? importedAt,
        collectionFieldIds: this.remapSnapshotIds(
          row.collectionFieldIds,
          idMaps.collection_fields
        ),
        itemIds: this.remapSnapshotIds(
          row.itemIds,
          idMaps.items
        ),
        itemValueIds: this.remapSnapshotIds(
          row.itemValueIds,
          idMaps.item_values
        ),
        itemImageIds: this.remapSnapshotIds(
          row.itemImageIds,
          idMaps.item_images
        ),
        itemNoteIds: this.remapSnapshotIds(
          row.itemNoteIds,
          idMaps.item_notes
        ),
        tagIds: this.remapSnapshotIds(
          row.tagIds,
          idMaps.tags
        ),
      })),
    };

    return importedData;
  }

  private createIdMap(rows: DataRow[]): Map<string, string> {
    const map = new Map<string, string>();

    for (const row of rows) {
      if (typeof row.id !== "string") {
        throw new Error("A record in the collection export has an invalid ID.");
      }

      if (map.has(row.id)) {
        throw new Error("Duplicate record ID found in collection export.");
      }

      map.set(row.id, generateId());
    }

    return map;
  }

  private remapSnapshotIds(
    value: unknown,
    idMap: Map<string, string>
  ): string {
    if (typeof value !== "string") {
      throw new Error("Invalid collection deletion snapshot.");
    }

    let ids: unknown;

    try {
      ids = JSON.parse(value);
    } catch {
      throw new Error("Invalid collection deletion snapshot data.");
    }

    if (!Array.isArray(ids)) {
      throw new Error("Invalid collection deletion snapshot data.");
    }

    // Some snapshot IDs may refer to records that no longer exist.
    // Keep only references to records included in this export.
    const remappedIds = ids
      .filter((id): id is string => typeof id === "string" && idMap.has(id))
      .map((id) => idMap.get(id)!);

    return JSON.stringify(remappedIds);
  }
}

export const collectionImportDataService = new CollectionImportDataService();
