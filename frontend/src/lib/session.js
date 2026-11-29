// Reads the logged-in user saved by the login pages.
// Returns null if nothing is saved or the saved value is broken.
export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch {
    return null;
  }
}
