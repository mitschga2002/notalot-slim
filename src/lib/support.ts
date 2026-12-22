export interface ApiSupport {
  name: string;
  supported: boolean;
}

// The Prompt API is checked in model.ts.
export function checkSupport(scope: object): ApiSupport[] {
  return [
    {
      name: "Document Picture-in-Picture",
      supported: "documentPictureInPicture" in scope,
    },
  ];
}
