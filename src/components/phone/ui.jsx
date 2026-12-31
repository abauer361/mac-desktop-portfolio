import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { goBack, pushBack } from "./backStack";

const splitQuery = "(min-width: 744px) and (min-height: 500px)";

const useIsSplit = () => {
  const [isSplit, setIsSplit] = useState(
    () => window.matchMedia(splitQuery).matches
  );
  useEffect(() => {
    const media = window.matchMedia(splitQuery);
    const onChange = () => setIsSplit(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return isSplit;
};

// A scrolling screen whose large title shrinks into the bar as you scroll
export const Screen = ({ title, isLarge, back, onBack, className = "", children }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  return (
    <section className={`ph-screen ${className}`}>
      <header className={`ph-navbar ${isScrolled ? "is-scrolled" : ""}`}>
        {onBack && (
          <button type="button" className="ph-back" onClick={onBack}>
            <ChevronLeft aria-hidden="true" />
            {back}
          </button>
        )}
        {title && (
          <span className="ph-navbar-title" aria-hidden={isLarge && !isScrolled}>
            {title}
          </span>
        )}
      </header>
      <div
        className="ph-scroll"
        onScroll={(e) =>
          setIsScrolled(e.currentTarget.scrollTop > (isLarge ? 36 : 4))
        }
      >
        {isLarge && <h2 className="ph-large-title">{title}</h2>}
        {children}
      </div>
    </section>
  );
};

// List and detail. On a phone the detail slides over the list; on a tablet
// they sit side by side. `root` receives (openPage, currentPageId).
export const NavStack = ({ title, className = "", initialPage, root }) => {
  const isSplit = useIsSplit();
  const [page, setPage] = useState(null); // { id, title, content, hasHistory }
  const [isLeaving, setIsLeaving] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const dismiss = () => {
    setIsLeaving(true);
    timer.current = setTimeout(() => {
      setPage(null);
      setIsLeaving(false);
    }, 340);
  };

  const openPage = (next) => {
    clearTimeout(timer.current);
    setIsLeaving(false);
    if (!isSplit && !page) pushBack(dismiss);
    setPage((current) => ({
      ...next,
      hasHistory: current ? current.hasHistory : !isSplit,
    }));
  };

  const shown = page || (isSplit ? initialPage : null);

  return (
    <div className={`ph-stack ${isSplit ? "is-split" : ""} ${className}`}>
      <div
        className={`ph-pane ${shown && !isLeaving ? "is-under" : ""}`}
        inert={!isSplit && shown && !isLeaving ? "" : undefined}
      >
        <Screen title={title} isLarge>
          {root(openPage, shown?.id)}
        </Screen>
      </div>
      {shown && (
        <div
          key={isSplit ? shown.id : "detail"}
          className={`ph-pane ph-detail ${isLeaving ? "is-leaving" : ""}`}
        >
          <Screen
            title={shown.title}
            back={title}
            onBack={
              isSplit ? undefined : page?.hasHistory ? goBack : dismiss
            }
          >
            {shown.content}
          </Screen>
        </div>
      )}
    </div>
  );
};

export const Group = ({ children }) => <ul className="ph-group">{children}</ul>;

export const Row = ({ icon: Icon, color, label, isActive, href, onClick }) => {
  const body = (
    <>
      {Icon && (
        <span className="ph-row-icon" style={{ background: color }}>
          <Icon aria-hidden="true" />
        </span>
      )}
      <span className="ph-row-label">{label}</span>
      {href ? (
        <ExternalLink className="ph-row-end" aria-hidden="true" />
      ) : (
        <ChevronRight className="ph-row-end" aria-hidden="true" />
      )}
    </>
  );
  return (
    <li>
      {href ? (
        <a className="ph-row" href={href} target="_blank" rel="noreferrer">
          {body}
        </a>
      ) : (
        <button
          type="button"
          className="ph-row"
          aria-current={isActive ? "true" : undefined}
          onClick={onClick}
        >
          {body}
        </button>
      )}
    </li>
  );
};
