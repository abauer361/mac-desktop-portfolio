// Phones hand a tapped link to the site's own app when it is installed, but
// iOS can skip that for links that open a new tab. These open in place: the
// app if the visitor has it, the website if not.
export const opensNativeApp = (url) =>
  /^https:\/\/www\.linkedin\.com\//.test(url);
