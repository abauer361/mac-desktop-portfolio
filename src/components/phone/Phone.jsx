import { useCallback, useEffect, useRef, useState } from "react";
import "./phone.css";
import HomeScreen from "./HomeScreen";
import AppLayer from "./AppLayer";
import AppLinkFallback from "./AppLinkFallback";
import { clearBack, listenForBack, pushBack } from "./backStack";
import { chromeFor } from "./chrome";
import { findApp } from "./registry";

const setMeta = (name, content) => {
  let tag = document.querySelector(`meta[name="${name}"]`);
  const isNew = !tag;
  if (isNew) {
    tag = document.createElement("meta");
    tag.name = name;
    document.head.append(tag);
  }
  const previous = tag.content;
  tag.content = content;
  return () => (isNew ? tag.remove() : (tag.content = previous));
};

const HOME_TINT = "#5fa9b4";

const Phone = () => {
  const [open, setOpen] = useState(null); // { app, origin, isKeyboard }
  const [isClosing, setIsClosing] = useState(false);
  const layerRef = useRef(null);

  useEffect(() => {
    const restoreViewport = setMeta(
      "viewport",
      "width=device-width, initial-scale=1.0, viewport-fit=cover"
    );
    const stopListening = listenForBack();
    return () => {
      restoreViewport();
      stopListening();
    };
  }, []);

  const tint = open && !isClosing ? chromeFor(open.app.label).background : HOME_TINT;
  useEffect(() => setMeta("theme-color", tint), [tint]);

  const openApp = useCallback((app, origin, isKeyboard) => {
    setIsClosing(false);
    setOpen({ app, origin, isKeyboard });
    pushBack(() => layerRef.current?.close());
  }, []);

  // One app opening another, e.g. Contacts to Contact Me
  const switchApp = useCallback((label) => {
    const app = findApp(label);
    if (app) setOpen({ app, origin: null, isKeyboard: false });
  }, []);

  const handleClosed = useCallback(() => {
    clearBack();
    setOpen((current) => {
      if (current?.isKeyboard) current.origin.focus({ preventScroll: true });
      return null;
    });
    setIsClosing(false);
  }, []);

  return (
    <div className="ph-root">
      <HomeScreen onOpen={openApp} isCovered={Boolean(open) && !isClosing} />
      {open && (
        <AppLayer
          key={open.app.label}
          ref={layerRef}
          app={open.app}
          origin={open.origin}
          isKeyboard={open.isKeyboard}
          onSwitchApp={switchApp}
          onClosing={() => setIsClosing(true)}
          onClosed={handleClosed}
        />
      )}
      <AppLinkFallback />
    </div>
  );
};

export default Phone;
