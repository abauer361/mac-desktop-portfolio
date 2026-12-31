import { useEffect, useState } from "react";
import { websiteFor } from "./links";
import { appForLink } from "./registry";

const WAIT = 2500;

// Offers the website when a link to another app didn't leave the page, which
// means the visitor doesn't have that app. It never redirects by itself: iOS
// may still be asking them whether to open the app.
const AppLinkFallback = () => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let timer;
    const cancel = () => {
      clearTimeout(timer);
      setUrl(null);
    };
    const onClick = (e) => {
      const link = e.target.closest?.("a[href]");
      const website = link && websiteFor(link.getAttribute("href"));
      if (!website) return;
      cancel();
      timer = setTimeout(() => setUrl(website), WAIT);
    };
    const onHide = () => document.hidden && cancel();
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", cancel);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", cancel);
    };
  }, []);

  useEffect(() => {
    if (!url) return undefined;
    const timer = setTimeout(() => setUrl(null), 12000);
    return () => clearTimeout(timer);
  }, [url]);

  if (!url) return null;
  const app = appForLink(url);
  return (
    <a
      className="ph-banner is-top"
      href={url}
      target="_blank"
      rel="noreferrer"
      onClick={() => setUrl(null)}
    >
      <img src={app.icon} alt="" />
      <span role="status">
        <strong>{app.label} app didn&apos;t open?</strong>
        View the profile in your browser
      </span>
    </a>
  );
};

export default AppLinkFallback;
