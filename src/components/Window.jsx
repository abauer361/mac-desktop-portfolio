// Welcome from either GitHub or the VS Code App on my website!
// This is where the window control functionality is setup/altered
// You can see the window size, window position, and topbar name
// are controlled here!

import React, { useState, useRef } from "react";
import close from "../images/window_controls/close.png";
import closeX from "../images/window_controls/closeX.png";
import Screen from "./Screen";
import { topBarNames } from ".";

// Apps that need more height than the default window.
const fittedApps = ["Veriff", "Mil", "Ski House"];

// Sits under the menu bar and above the dock, so the embedded flow
// opens already fitted to the desktop instead of a short default window.
const fittedWindowLayout = () => {
  const top = 36;
  const side = 36;
  const dockClearance = 108;
  const width = Math.min(920, Math.max(680, window.innerWidth - side * 2));
  const height = Math.min(
    860,
    Math.max(560, window.innerHeight - top - dockClearance)
  );
  return {
    x: Math.max(side, Math.round((window.innerWidth - width) / 2)),
    y: top,
    width,
    height,
  };
};

const Window = ({ isOpen, title, onClose, zInd, onFocus }) => {
  const [position, setPosition] = useState(() => {
    if (fittedApps.includes(title)) {
      const layout = fittedWindowLayout();
      return { x: layout.x, y: layout.y };
    }
    return {
      x: Math.random() * 165 + 35,
      y: Math.random() * 155 + 65,
    };
  });
  const [isDraggingBar, setIsDraggingBar] = useState(false);
  const [dragBarOffset, setDragBarOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [windowSize, setWindowSize] = useState(() => {
    if (fittedApps.includes(title)) {
      const layout = fittedWindowLayout();
      return { width: layout.width, height: layout.height };
    }
    return { width: 1000, height: 500 };
  });
  const [activeSizer, setActiveSizer] = useState(null);
  const windowRef = useRef(null);

  //-------------------------------- HANDLE RESIZE FUNCTIONALITY HERE ----------------------------------------------------
  const handleResize = (e) => {
    setIsResizing(true);
    const rect = windowRef.current.getBoundingClientRect();
    const sizerType = e.target.className
      .split(" ")
      .find((className) => className.includes("Sizer"))
      .replace("Sizer", "");
    setActiveSizer(sizerType);
  };

  React.useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resizeMove);
      window.addEventListener("mouseup", resizeUnclick);
    }
    return () => {
      window.removeEventListener("mousemove", resizeMove);
      window.removeEventListener("mouseup", resizeUnclick);
    };
  }, [isResizing]);

  const resizeMove = (e) => {
    if (isResizing) {
      const MIN_WIDTH = 450;
      const MIN_HEIGHT = 300;
      const MAX_WIDTH = window.innerWidth * 0.95;
      const MAX_HEIGHT = window.innerHeight * 0.8;
      let newY = position.y;
      let newX = position.x;
      let newWidth = windowSize.width;
      let newHeight = windowSize.height;

      if (activeSizer === "left") {
        newWidth = windowSize.width + position.x - e.clientX;
        newX = e.clientX;
      } else if (activeSizer === "right") {
        newWidth = e.clientX - position.x;
      } else if (activeSizer === "top") {
        newHeight = windowSize.height + position.y - e.clientY;
        newY = e.clientY;
      } else if (activeSizer === "bottom") {
        newHeight = e.clientY - position.y;
      } else if (activeSizer === "corner") {
        newWidth = e.clientX - position.x;
        newHeight = e.clientY - position.y;
      }

      //Set window constraints
      if (newWidth < MIN_WIDTH) {
        newWidth = MIN_WIDTH;
        newX = position.x;
      } else if (newWidth > MAX_WIDTH) {
        newWidth = MAX_WIDTH;
        newX = position.x;
      }
      if (newHeight < MIN_HEIGHT) {
        newHeight = MIN_HEIGHT;
        newY = position.y;
      } else if (newHeight > MAX_HEIGHT) {
        newHeight = MAX_HEIGHT;
        newY = position.y;
      }

      //Can't size outside of website
      if (newY < 25) {
        newY = 25;
        newHeight = windowSize.height + (position.y - 25);
      } else if (newY + newHeight > window.innerHeight) {
        // Prevent window from going below the viewport
        newHeight = window.innerHeight - newY;
      }

      if (newX < 0) {
        newX = 0;
        newWidth = windowSize.width + position.x;
      } else if (newX + newWidth > window.innerWidth) {
        // Prevent window from going beyond right edge
        newWidth = window.innerWidth - newX;
      }

      setWindowSize({
        width: newWidth,
        height: newHeight,
      });
      if (newX !== position.x || newY !== position.y) {
        setPosition({ x: newX, y: newY });
      }
    }
  };

  const resizeUnclick = () => {
    setIsResizing(false);
    setActiveSizer(null);
  };

  //-------------------------------- HANDLE BAR FUNCTIONALITY HERE ----------------------------------------------------
  const handleBarClick = (e) => {
    if (
      e.target.className.includes("title-bar") ||
      e.target.className.includes("title-text")
    ) {
      setIsDraggingBar(true);
      const rect = windowRef.current.getBoundingClientRect();
      setDragBarOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const handleBarMove = (e) => {
    if (isDraggingBar) {
      const newY = e.clientY - dragBarOffset.y;
      const newX = e.clientX - dragBarOffset.x;

      // Constrain Y position between navbar (25px) and window height
      const constrainedY = Math.min(
        Math.max(newY, 25),
        window.innerHeight - windowSize.height
      );

      // Constrain X position between 0 and window width
      const constrainedX = Math.min(
        Math.max(newX, 0),
        window.innerWidth - windowSize.width
      );

      setPosition({
        x: constrainedX,
        y: constrainedY,
      });
    }
  };

  const handleBarUnclick = () => {
    setIsDraggingBar(false);
  };

  React.useEffect(() => {
    if (isDraggingBar) {
      window.addEventListener("mousemove", handleBarMove);
      window.addEventListener("mouseup", handleBarUnclick);
    }
    return () => {
      window.removeEventListener("mousemove", handleBarMove);
      window.removeEventListener("mouseup", handleBarUnclick);
    };
  }, [isDraggingBar]);

  if (!isOpen) return null;

  return (
    <div
      ref={windowRef}
      className="fixed bg-white rounded-lg shadow-lg border border-gray-300 select-none"
      style={{
        left: position.x,
        top: position.y,
        width: windowSize.width,
        height: windowSize.height,
        cursor: isDraggingBar ? "grabbing" : "default",
        zIndex: zInd,
      }}
      onMouseDown={onFocus}
    >
      <section
        className="absolute topSizer w-full cursor-n-resize bg-transparent h-[2px] rounded"
        onMouseDown={handleResize}
      />
      <div
        className="title-bar bg-gray-200 p-2 rounded-t-lg flex items-center h-9"
        onMouseDown={handleBarClick}
      >
        <button
          onClick={onClose}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="bg-transparent select-none size-3"
        >
          <img src={isHovered ? closeX : close} alt="close" />
        </button>
        <div className="flex-1 flex justify-center title-text">
          <span className="text-sm font-medium select-none title-text">
            {/* If we find something, then x.name else title [find() returns first value when true] */}
            {topBarNames.find((x) => x.label === title)?.name || title}
          </span>
        </div>
      </div>
      <div className="flex-1 flex flex-col h-full">
        <section
          className="absolute leftSizer bg-gray-200 w-[10px] h-full -translate-x-[2px] -translate-y-[37px] cursor-w-resize rounded"
          onMouseDown={handleResize}
        />
        {title === "Veriff" ? (
          <div className="absolute inset-x-2 bottom-1.5 top-9 overflow-hidden">
            <Screen app={title} />
          </div>
        ) : (
          <div className="flex h-[calc(100%-44px)] w-[calc(100%-18px)] translate-x-2 screenSection items-center justify-center overflow-hidden">
            <Screen app={title} />
          </div>
        )}
        <section
          className="absolute rightSizer bg-gray-200 right-0 w-[10px] h-[calc(100%-8px)] cursor-e-resize -translate-y-9 rounded"
          onMouseDown={handleResize}
        />
        <section
          className="absolute bottomSizer -bottom-1 bg-gray-200 h-2.5 w-[calc(100%-5px)] -translate-x-0.5 -translate-y-0.5 cursor-s-resize rounded"
          onMouseDown={handleResize}
        />
        <section
          className="absolute cornerSizer -bottom-2.5 right-0 bg-gray-200 h-[14px] w-[12px] -translate-y-2 translate-x-[1px] cursor-nwse-resize rounded"
          onMouseDown={handleResize}
        />
      </div>
    </div>
  );
};

export default Window;
