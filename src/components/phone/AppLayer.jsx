import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import AppContent from "./AppContent";
import { chromeFor } from "./chrome";

const OPEN = { duration: 460, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
const CLOSE = { duration: 380, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
const FULL = { transform: "none", clipPath: "inset(0px 0px round 0px)" };

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Where the app sits when it is shrunk into its icon: scaled down, and clipped
// to the icon's shape, so it grows out of the icon like on an iPhone.
const iconFrame = (layer, origin) => {
  const tile = origin?.isConnected && origin.querySelector("[data-tile]");
  if (!tile) return null;
  // Home is scaled back while an app covers it; measure where it will end up
  const home = tile.closest(".ph-home");
  home.style.transition = home.style.transform = "none";
  const icon = tile.getBoundingClientRect();
  home.style.transition = home.style.transform = "";
  const { offsetWidth: w, offsetHeight: h } = layer;
  if (!icon.width || icon.right <= 0 || icon.left >= w) return null;
  const scale = Math.max(icon.width / w, icon.height / h);
  const clipW = icon.width / scale;
  const clipH = icon.height / scale;
  const radius = parseFloat(getComputedStyle(tile).borderRadius) / scale;
  const x = icon.left + icon.width / 2 - w / 2;
  const y = icon.top + icon.height / 2 - h / 2;
  return {
    clipW,
    clipH,
    frame: {
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${(h - clipH) / 2}px ${(w - clipW) / 2}px round ${radius}px)`,
    },
  };
};

const AppLayer = forwardRef(
  ({ app, origin, isKeyboard, onSwitchApp, onClosing, onClosed }, ref) => {
    const layerRef = useRef(null);
    const coverRef = useRef(null);
    const closing = useRef(false);
    const drag = useRef(null);
    const wasDragged = useRef(false);
    const { background, isDark } = chromeFor(app.label);

    const placeCover = (icon) => {
      coverRef.current.style.width = `${icon.clipW}px`;
      coverRef.current.style.height = `${icon.clipH}px`;
    };

    useLayoutEffect(() => {
      const layer = layerRef.current;
      // Moving focus during a tap can bring up the on-screen keyboard
      if (isKeyboard) layer.focus({ preventScroll: true });
      const icon = prefersReducedMotion() ? null : iconFrame(layer, origin);
      if (!icon) {
        layer.animate([{ opacity: 0 }, { opacity: 1 }], 180);
        return;
      }
      placeCover(icon);
      layer.animate([icon.frame, FULL], OPEN);
      coverRef.current.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }],
        { duration: OPEN.duration * 0.5 }
      );
    }, [origin, isKeyboard]);

    const close = () => {
      if (closing.current) return;
      closing.current = true;
      onClosing();
      const layer = layerRef.current;
      const icon = prefersReducedMotion() ? null : iconFrame(layer, origin);
      const { transform, clipPath } = getComputedStyle(layer);
      const from = {
        transform,
        clipPath: clipPath === "none" ? FULL.clipPath : clipPath,
      };
      let animation;
      if (icon) {
        placeCover(icon);
        coverRef.current.animate(
          [{ opacity: 0 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }],
          { duration: CLOSE.duration, fill: "forwards" }
        );
        animation = layer.animate([from, icon.frame], {
          ...CLOSE,
          fill: "forwards",
        });
      } else {
        animation = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 180,
          fill: "forwards",
        });
      }
      animation.finished.then(onClosed, onClosed);
    };

    useImperativeHandle(ref, () => ({ close }));

    useEffect(() => {
      const onKeyDown = (e) => e.key === "Escape" && close();
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    });

    // Keep text fields above the on-screen keyboard, which covers the page
    // instead of resizing it.
    useEffect(() => {
      const viewport = window.visualViewport;
      if (!viewport) return undefined;
      const update = () => {
        const layer = layerRef.current;
        const isTyping = layer.contains(document.activeElement)
          && document.activeElement.matches("input, textarea");
        const isCovered = window.innerHeight - viewport.height > 120;
        const fit = isTyping && isCovered && viewport.scale < 1.05;
        layer.style.top = fit ? `${viewport.offsetTop}px` : "";
        layer.style.height = fit ? `${viewport.height}px` : "";
      };
      viewport.addEventListener("resize", update);
      viewport.addEventListener("scroll", update);
      return () => {
        viewport.removeEventListener("resize", update);
        viewport.removeEventListener("scroll", update);
      };
    }, []);

    // Swipe up on the home bar: the app shrinks and follows the finger
    const onPointerDown = (e) => {
      if (closing.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      wasDragged.current = false;
      drag.current = { startY: e.clientY, startX: e.clientX, dy: 0 };
    };
    const onPointerMove = (e) => {
      if (!drag.current) return;
      const dy = Math.max(0, drag.current.startY - e.clientY);
      const dx = e.clientX - drag.current.startX;
      drag.current.dy = dy;
      if (dy > 8) wasDragged.current = true;
      const layer = layerRef.current;
      const h = layer.offsetHeight;
      const scale = 1 - 0.75 * Math.min(dy / h, 0.8);
      layer.style.transform = `translate(${dx * 0.5}px, ${(h * (1 - scale)) / 2 - dy}px) scale(${scale})`;
      layer.style.clipPath = `inset(0px 0px round ${Math.min(dy, 40)}px)`;
    };
    const onPointerUp = () => {
      if (!drag.current) return;
      const { dy } = drag.current;
      drag.current = null;
      if (dy > 56) {
        close();
      } else if (wasDragged.current) {
        const layer = layerRef.current;
        const { transform, clipPath } = layer.style;
        layer.style.transform = "";
        layer.style.clipPath = "";
        layer.animate([{ transform, clipPath }, FULL], {
          duration: 260,
          easing: OPEN.easing,
        });
      }
    };

    return (
      <div
        ref={layerRef}
        className={`ph-app ${isDark ? "is-dark" : ""}`}
        style={{ background }}
        role="dialog"
        aria-modal="true"
        aria-label={app.label}
        tabIndex={-1}
      >
        <div className="ph-app-body">
          <AppContent app={app} onSwitchApp={onSwitchApp} />
        </div>
        <button
          type="button"
          className="ph-homebar"
          aria-label="Go to Home Screen"
          onClick={() => {
            // A drag that springs back still ends in a click; ignore that one
            if (!wasDragged.current) close();
            wasDragged.current = false;
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span />
        </button>
        <div className="ph-cover" ref={coverRef} aria-hidden="true">
          <img
            src={app.icon}
            alt=""
            className={app.isRawIcon ? "is-raw" : undefined}
          />
        </div>
      </div>
    );
  }
);
AppLayer.displayName = "AppLayer";

export default AppLayer;
