// The phone's home screen is built from the same lists as the desktop
// (src/constants/index.js), so an app added there shows up here as well.
import { desktopApps, dockerApps } from "../../constants";
import * as appIcons from "../../images/app_icons";

// Optional full-bleed 180px versions, named after the export in app_icons.
// Without one, the desktop icon is used and zoomed to fill the tile.
const tiles = import.meta.glob("../../images/phone/icons/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

const tileFor = (photo) => {
  const name = Object.keys(appIcons).find((key) => appIcons[key] === photo);
  return tiles[`../../images/phone/icons/${name}.webp`];
};

// Dock.jsx adds Terminal and Trash itself, so they aren't in the shared lists
const everyApp = [
  ...desktopApps,
  ...dockerApps,
  { photo: appIcons.terminal, label: "Terminal" },
  { photo: appIcons.trashcan, label: "Trash" },
];

const apps = everyApp
  .filter((app, i) => everyApp.findIndex((a) => a.label === app.label) === i)
  .map((app) => {
    const tile = tileFor(app.photo);
    return { ...app, icon: tile || app.photo, isRawIcon: !tile };
  });

const dockLabels = ["About Andrew", "Contact Me", "Photos", "Safari"];

export const findApp = (label) => apps.find((app) => app.label === label);
export const appForLink = (url) =>
  apps.find((app) => app.externalLink?.startsWith(url));
export const dockApps = dockLabels.map(findApp).filter(Boolean);
export const gridApps = apps.filter((app) => !dockLabels.includes(app.label));
