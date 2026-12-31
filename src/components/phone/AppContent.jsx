import About from "./apps/About";
import Bland from "./apps/Bland";
import Contacts from "./apps/Contacts";
import Mail from "./apps/Mail";
import Nike from "./apps/Nike";
import Notes from "./apps/Notes";
import Photos from "./apps/Photos";
import Terminal from "./apps/Terminal";
import Trash from "./apps/Trash";
import VSCode from "./apps/VSCode";
import WebApp from "./apps/WebApp";

// Apps whose desktop version needs a window, a mouse or a keyboard get a phone
// version here. Everything else runs its desktop component full screen.
const phoneApps = {
  "About Andrew": About,
  "Contact Me": Mail,
  Bland,
  Contacts,
  Nike,
  Notes,
  Photos,
  Terminal,
  Trash,
  "VS Code": VSCode,
};

const AppContent = ({ app, onSwitchApp }) => {
  const App = phoneApps[app.label] || WebApp;
  return <App app={app} onSwitchApp={onSwitchApp} />;
};

export default AppContent;
