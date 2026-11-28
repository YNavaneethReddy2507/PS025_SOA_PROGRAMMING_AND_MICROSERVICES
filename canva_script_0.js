(function pushPageBuildIdentityToNativeShell(identity) {
  if (typeof window === 'undefined') {
    return;
  }
  if (Object.values(identity).every(value => value == null)) {
    return;
  }
  const json = JSON.stringify(identity);
  if (window.Android?.onPageBuildIdentityReady) {
    // Android-shaped device
    window.Android.onPageBuildIdentityReady(json);
  } else if (window.Harmony?.onPageBuildIdentityReady) {
    // HarmonyOS-shaped device
    window.Harmony.onPageBuildIdentityReady(json);
  } else if (window.webkit?.messageHandlers?.pageBuildIdentityReady) {
    // iOS-shaped device
    window.webkit.messageHandlers.pageBuildIdentityReady.postMessage(json);
  } else if (window.ElectronBridge?.onPageBuildIdentityReady) {
    // Canva desktop app
    window.ElectronBridge.onPageBuildIdentityReady(json);
  } else {
    // No native platform detected. Nothing to notify.
  }
})({stack: 'export_website', variant:  null , version: '51deb57aa9b60bf4fc62661ec9610da1553b6ebd', releaseName: '20261127-02-51deb57', deploymentGroup: 'STABLE'});