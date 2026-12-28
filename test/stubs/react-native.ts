// Stub so typecheck and tests run without installing react-native.
export const Linking = {
  canOpenURL: async (_url: string): Promise<boolean> => false,
  openURL: async (_url: string): Promise<void> => undefined,
};
