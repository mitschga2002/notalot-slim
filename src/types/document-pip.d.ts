// Document Picture-in-Picture isn't in TypeScript's DOM types yet.
interface DocumentPictureInPicture extends EventTarget {
  readonly window: Window | null;
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
}

declare const documentPictureInPicture: DocumentPictureInPicture;
