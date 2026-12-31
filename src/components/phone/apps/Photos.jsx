import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { photos } from "../../../images/photos_app_photos";
import { goBack, pushBack } from "../backStack";
import { Screen } from "../ui";

const originals = import.meta.glob(
  "../../../images/photos_app_photos/*.{jpg,jpeg,png,webp}",
  { eager: true, import: "default", query: "?url" }
);
const thumbs = import.meta.glob("../../../images/phone/thumbs/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

// Small square versions keep the grid light. A photo without one still works;
// it just loads at full size.
const thumbFor = (photo) => {
  const path = Object.keys(originals).find((key) => originals[key] === photo);
  const name = path?.split("/").pop().replace(/\.\w+$/, "");
  return thumbs[`../../../images/phone/thumbs/${name}.webp`] || photo;
};

const library = photos.map((photo) => ({ photo, thumb: thumbFor(photo) }));

const Viewer = ({ startAt, isKeyboard }) => {
  const stripRef = useRef(null);
  const [index, setIndex] = useState(startAt);
  const indexRef = useRef(startAt);

  // Line up on the right photo at first, and again after the phone rotates
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const align = () => {
      strip.scrollLeft = indexRef.current * strip.clientWidth;
    };
    align();
    if (isKeyboard) strip.focus({ preventScroll: true });
    const observer = new ResizeObserver(align);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [isKeyboard]);

  const handleScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget;
    const next = Math.round(scrollLeft / clientWidth);
    if (next === indexRef.current) return;
    indexRef.current = next;
    setIndex(next);
  };

  return (
    <div className="ph-viewer">
      <header>
        <button type="button" className="ph-back" onClick={goBack}>
          <ChevronLeft aria-hidden="true" />
          Photos
        </button>
        <span aria-live="polite">
          {index + 1} of {library.length}
        </span>
      </header>
      <div
        className="ph-strip"
        ref={stripRef}
        onScroll={handleScroll}
        tabIndex={0}
        aria-label="Photo viewer, swipe or use the arrow keys"
        role="group"
      >
        {library.map(({ photo }, i) => (
          <div key={photo}>
            {Math.abs(i - index) <= 1 && (
              <img src={photo} alt={`Photo ${i + 1}`} draggable="false" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const Photos = () => {
  const [startAt, setStartAt] = useState(null);
  const [isKeyboard, setIsKeyboard] = useState(false);
  const closeViewer = useCallback(() => setStartAt(null), []);

  return (
    <>
      <Screen title="Photos" isLarge className="ph-photos">
        <div className="ph-photo-grid">
          {library.map(({ photo, thumb }, i) => (
            <button
              key={photo}
              type="button"
              aria-label={`Open photo ${i + 1}`}
              onClick={(e) => {
                setIsKeyboard(e.detail === 0);
                setStartAt(i);
                pushBack(closeViewer);
              }}
            >
              <img src={thumb} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </Screen>
      {startAt !== null && (
        <Viewer startAt={startAt} isKeyboard={isKeyboard} />
      )}
    </>
  );
};

export default Photos;
