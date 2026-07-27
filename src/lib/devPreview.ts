// Detect if we're in Sticklight SANDBOX preview (development mode only)
// Published apps run in their own window, not in an iframe
export const isDevPreview = () => {
  return false;
};
