// Background behind each app and its home bar. Anything not listed is white.
const chrome = {
  "About Andrew": { background: "#f2f2f7" },
  Contacts: { background: "#f2f2f7" },
  Notes: { background: "#f2f2f7" },
  Bland: { background: "#fffdf5" },
  Spotify: { background: "#7d4511", isDark: true },
  Terminal: { background: "#000000", isDark: true },
  "VS Code": { background: "#1f1f1f", isDark: true },
};

export const chromeFor = (label) => chrome[label] || { background: "#ffffff" };
