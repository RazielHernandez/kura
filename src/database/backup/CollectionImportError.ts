export type CollectionImportErrorCode =
  | "DUPLICATE_COLLECTION_NAME"
  | "DATABASE_CONSTRAINT"
  | "IMAGE_IMPORT_FAILED"
  | "INVALID_COLLECTION_DATA"
  | "UNKNOWN";

export class CollectionImportError extends Error {
  constructor(
    public readonly code: CollectionImportErrorCode,
    message: string
  ) {
    super(message);
    this.name = "CollectionImportError";
  }
}
