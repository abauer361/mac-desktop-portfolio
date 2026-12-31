// LinkedIn's website sends phones to the App Store even when the app is
// installed, so phones get a link that goes straight to the app instead.
const LINKEDIN = /^https:\/\/www\.linkedin\.com\/(.+?)\/?$/;

const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  // iPads call themselves Macs
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);

// The link that opens a site's own app, or null to use the website as usual
export const appLinkFor = (url) => {
  const [, path] = url?.match(LINKEDIN) || [];
  if (!path) return null;
  if (isIOS) return `linkedin://${path}`;
  if (isAndroid) {
    // Android opens the website by itself when the app is missing
    return `intent://www.linkedin.com/${path}#Intent;scheme=https;package=com.linkedin.android;S.browser_fallback_url=${encodeURIComponent(
      url
    )};end`;
  }
  return null;
};

// iOS doesn't say when an app link goes nowhere, so AppLinkFallback watches
// for that. Returns the website behind an iOS app link.
export const websiteFor = (appLink) =>
  appLink.startsWith("linkedin://")
    ? appLink.replace("linkedin://", "https://www.linkedin.com/")
    : null;
