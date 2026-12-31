import { useEffect, useRef, useState } from "react";
import DesktopScreen from "../../Screen";

const GIVE_UP_AFTER = 6000;

const SETTLE_TIME = 600;

// Runs an app's desktop component full screen, behind a launch screen that
// clears once the embedded site has loaded. Some sites jump to a text field as
// they load, which would bring up the keyboard, so nothing inside can take
// focus until it has settled.
const WebApp = ({ app, children }) => {
  const ref = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isSettled, setIsSettled] = useState(false);

  useEffect(() => {
    const container = ref.current;
    const finish = () => setIsReady(true);
    if (!container.querySelector("iframe")) {
      finish();
      setIsSettled(true);
      return undefined;
    }
    // load doesn't bubble, but it can be caught on the way down. The launch
    // screen's own icon fires it too.
    const onLoad = (e) => e.target.tagName === "IFRAME" && finish();
    container.addEventListener("load", onLoad, true);
    const timer = setTimeout(finish, GIVE_UP_AFTER);
    return () => {
      container.removeEventListener("load", onLoad, true);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isSettled) return undefined;
    const returnFocus = () => {
      const focused = document.activeElement;
      if (ref.current.contains(focused)) focused.blur();
    };
    window.addEventListener("blur", returnFocus);
    const timer = isReady && setTimeout(() => setIsSettled(true), SETTLE_TIME);
    return () => {
      window.removeEventListener("blur", returnFocus);
      clearTimeout(timer);
    };
  }, [isReady, isSettled]);

  return (
    <div className="ph-web" ref={ref}>
      <div className="ph-site" inert={isSettled ? undefined : ""}>
        {children || <DesktopScreen app={app.label} />}
      </div>
      <div className={`ph-launch ${isReady ? "is-done" : ""}`} aria-hidden="true">
        <span className="ph-tile">
          <img
            src={app.icon}
            alt=""
            className={app.isRawIcon ? "is-raw" : undefined}
          />
        </span>
      </div>
    </div>
  );
};

export default WebApp;
