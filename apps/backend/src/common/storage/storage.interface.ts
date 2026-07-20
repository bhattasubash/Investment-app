export interface StorageService {
  /**
   * Uploads a file buffer to the configured storage backend (local disk or AWS S3).
   * @param file Object containing file buffer, original name, and mime-type.
   * @param folder The folder path or key prefix under which to store the file.
   * @returns Fully qualified public/accessible URL of the uploaded file.
   */
  upload(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<string>;

  /**
   * Deletes a file from the storage backend based on its fully qualified URL.
   * @param fileUrl The URL of the file to delete.
   */
  delete(fileUrl: string): Promise<void>;
}
