// Lets the browser's back button or edge swipe step back through the phone
// (page, then app) instead of leaving the site.
//
// Sites embedded in an app add history entries of their own, so going back a
// known number of steps can stop short. Every entry gets an increasing id, and
// ones left over from a closed app are skipped.
const stack = []; // { id, onBack }
let lastId = 0;

export const pushBack = (onBack) => {
  lastId += 1;
  stack.push({ id: lastId, onBack });
  window.history.pushState({ phoneId: lastId }, "");
};

export const goBack = () => window.history.back();

// Going home from any depth: forget the open pages without running them
export const clearBack = () => {
  const depth = stack.length;
  stack.length = 0;
  if (depth) window.history.go(-depth);
};

export const listenForBack = () => {
  window.history.replaceState({ phoneId: 0 }, "");
  const onPopState = () => {
    const id = window.history.state?.phoneId ?? 0;
    while (stack.length && stack[stack.length - 1].id > id) {
      stack.pop().onBack();
    }
    const isLeftOver = id > 0 && !stack.some((entry) => entry.id === id);
    if (isLeftOver) window.history.back();
  };
  window.addEventListener("popstate", onPopState);
  return () => {
    window.removeEventListener("popstate", onPopState);
    stack.length = 0;
  };
};
