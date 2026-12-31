import { useLayoutEffect, useRef, useState } from "react";
import { appLinkFor } from "./links";
import { dockApps, findApp, gridApps } from "./registry";
import headshot from "../../images/phone/headshot.webp";

const WIDGET_COLS = 4;
const WIDGET_ROWS = 2;

// How many icons fit, from the space the grid actually has
const measure = (width, height) => {
  const isTablet = width >= 600 && height >= 420;
  const cols = isTablet ? 6 : width >= 600 ? 8 : 4;
  const pitch = isTablet ? 124 : 84;
  const rows = Math.max(1, Math.floor(height / pitch));
  const hasWidget = rows >= WIDGET_ROWS + 1;
  const widgetCells = hasWidget ? WIDGET_COLS * WIDGET_ROWS : 0;
  const firstPage = cols * rows - widgetCells;
  const pages = [gridApps.slice(0, firstPage)];
  for (let i = firstPage; i < gridApps.length; i += cols * rows) {
    pages.push(gridApps.slice(i, i + cols * rows));
  }
  const rowHeight = Math.min(height / rows, isTablet ? 148 : 102);
  return { cols, rowHeight, hasWidget, pages };
};

// Enter or Space on a real keyboard, rather than a tap
const isFromKeyboard = (e) => e.detail === 0;

const AppIcon = ({ app, onOpen, isLabeled }) => {
  const tile = (
    <>
      <span className="ph-tile" data-tile>
        <img
          src={app.icon}
          alt=""
          draggable="false"
          className={app.isRawIcon ? "is-raw" : undefined}
        />
      </span>
      {isLabeled && <span className="ph-label">{app.label}</span>}
    </>
  );

  if (app.externalLink) {
    const appLink = appLinkFor(app.externalLink);
    return (
      <a
        className="ph-icon"
        {...(appLink
          ? { href: appLink, "aria-label": app.label }
          : {
              href: app.externalLink,
              target: "_blank",
              rel: "noreferrer",
              "aria-label": `${app.label}, opens in a new tab`,
            })}
      >
        {tile}
      </a>
    );
  }
  return (
    <button
      type="button"
      className="ph-icon"
      aria-label={app.label}
      onClick={(e) => onOpen(app, e.currentTarget, isFromKeyboard(e))}
    >
      {tile}
    </button>
  );
};

const AboutWidget = ({ onOpen }) => {
  const app = findApp("About Andrew");
  return (
    <button
      type="button"
      className="ph-widget"
      onClick={(e) => onOpen(app, e.currentTarget, isFromKeyboard(e))}
    >
      <span className="ph-widget-card" data-tile>
        <span className="ph-widget-text">
          <strong>Hey All! I&apos;m Andrew</strong>
          <span>
            I&apos;m an engineer that loves to build things, including this
            website!
          </span>
        </span>
        <img src={headshot} alt="" draggable="false" />
      </span>
      <span className="ph-label">About Andrew</span>
    </button>
  );
};

const HomeScreen = ({ onOpen, isCovered }) => {
  const pagesRef = useRef(null);
  const [layout, setLayout] = useState(null);
  const [page, setPage] = useState(0);

  useLayoutEffect(() => {
    const pages = pagesRef.current;
    const update = () => {
      setLayout(measure(pages.clientWidth, pages.clientHeight));
      setPage(Math.round(pages.scrollLeft / pages.clientWidth) || 0);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(pages);
    return () => observer.disconnect();
  }, []);

  const goToPage = (index) => {
    const pages = pagesRef.current;
    pages.scrollTo({ left: index * pages.clientWidth, behavior: "smooth" });
  };

  return (
    <main
      className={`ph-home ${isCovered ? "is-covered" : ""}`}
      inert={isCovered ? "" : undefined}
    >
      <h1 className="ph-sr-only">Andrew Bauer&apos;s portfolio</h1>
      <div
        className="ph-pages"
        ref={pagesRef}
        onScroll={(e) =>
          setPage(
            Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)
          )
        }
      >
        {layout?.pages.map((apps, i) => (
          <div
            key={i}
            className="ph-page"
            style={{
              gridTemplateColumns: `repeat(${layout.cols}, 1fr)`,
              gridAutoRows: layout.rowHeight,
            }}
          >
            {i === 0 && layout.hasWidget && <AboutWidget onOpen={onOpen} />}
            {apps.map((app) => (
              <AppIcon key={app.label} app={app} onOpen={onOpen} isLabeled />
            ))}
          </div>
        ))}
      </div>

      <div className="ph-dots">
        {layout?.pages.length > 1 &&
          layout.pages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Page ${i + 1} of ${layout.pages.length}`}
              aria-current={i === page ? "true" : undefined}
              onClick={() => goToPage(i)}
            />
          ))}
      </div>

      <nav className="ph-dock" aria-label="Dock">
        {dockApps.map((app) => (
          <AppIcon key={app.label} app={app} onOpen={onOpen} />
        ))}
      </nav>
    </main>
  );
};

export default HomeScreen;
