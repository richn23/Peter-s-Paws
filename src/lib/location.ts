// Small helper for the phone's location, kept in one place so it can be
// swapped for the native version when the app goes to the app stores.
// The phone only asks for permission when this is called.

export function getCurrentPosition(): Promise<[number, number]> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Location isn't available on this device."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve([pos.coords.latitude, pos.coords.longitude]),
      () => reject(new Error("We couldn't get your location.")),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  });
}
