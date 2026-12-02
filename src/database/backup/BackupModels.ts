export interface BackupManifest {
  format: "kura-backup";
  formatVersion: number;
  appVersion: string;
  createdAt: string;
  databaseVersion: number;
  includedTables: string[];
  imageCount: {
    originals: number;
    thumbnails: number;
  };
}

export interface BackupData {
  collections: Record<string, unknown>[];
  items: Record<string, unknown>[];
  collection_fields: Record<string, unknown>[];
  item_values: Record<string, unknown>[];
  item_images: Record<string, unknown>[];
  tags: Record<string, unknown>[];
  item_tags: Record<string, unknown>[];
  item_notes: Record<string, unknown>[];
  custom_lists: Record<string, unknown>[];
  list_items: Record<string, unknown>[];
  item_history: Record<string, unknown>[];
  app_settings: Record<string, unknown>[];
  collection_deletions: Record<string, unknown>[];
}

export interface BackupArchive {
  manifest: BackupManifest;
  data: BackupData;
}

export interface ImportedBackup extends BackupArchive {
  files: Record<string, Uint8Array>;
}

export interface CollectionExportManifest {
  format: "kura-collection";
  formatVersion: number;
  appVersion: string;
  createdAt: string;
  databaseVersion: number;
  collectionName: string;
  includedTables: string[];
  imageCount: {
    originals: number;
    thumbnails: number;
  };
}