import { useEffect, useRef, useState } from "react";
import DesktopScreen from "../../Screen";

const GIVE_UP_AFTER = 6000;

// Runs an app's desktop component full screen, behind a launch screen that
// clears once the embedded site has loaded.
const WebApp = ({ app, children }) => {
  const ref = useRef(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const container = ref.current;
    const finish = () => setIsReady(true);
    if (!container.querySelector("iframe")) {
      finish();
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

  return (
    <div className="ph-web" ref={ref}>
      {children || <DesktopScreen app={app.label} />}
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
