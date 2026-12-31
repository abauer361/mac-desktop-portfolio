import { useEffect, useState } from "react";
import WebApp from "./WebApp";

// The desktop explains this one with an alert box, which would freeze the
// opening animation. Here it arrives as a notification.
const Nike = ({ app }) => {
  const [isShown, setIsShown] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsShown(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <WebApp app={app}>
        <iframe src="https://tailwind.andrew-bauer.com/" title="Nike" />
      </WebApp>
      {isShown && (
        <button
          type="button"
          className="ph-banner"
          onClick={() => setIsShown(false)}
        >
          <img src={app.icon} alt="" />
          <span>
            <strong>Nike</strong>
            This is a web app I made to practice Tailwind CSS
          </span>
        </button>
      )}
    </>
  );
};

export default Nike;
