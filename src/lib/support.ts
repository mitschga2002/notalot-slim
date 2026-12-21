export interface ApiSupport {
  name: string;
  supported: boolean;
}

// Checks if the browser has both APIs.
export function checkSupport(scope: object): ApiSupport[] {
  return [
    { name: "Prompt API", supported: "LanguageModel" in scope },
    {
      name: "Document Picture-in-Picture",
      supported: "documentPictureInPicture" in scope,
    },
  ];
}
