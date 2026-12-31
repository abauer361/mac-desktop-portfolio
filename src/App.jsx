import { lazy, Suspense } from "react";
import "./App.css";
import "./index.css";
import "./phone-wallpaper.css";
import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import Desktop from "./components/Desktop";
import { useIsPhone } from "./hooks/useIsPhone";

// Loaded on demand so the desktop never downloads the phone code
const Phone = lazy(() => import("./components/phone/Phone.jsx"));

function App() {
  const isPhone = useIsPhone();

  if (isPhone) {
    return (
      <Suspense fallback={null}>
        <Phone />
      </Suspense>
    );
  }

  return (
    <>
      <MenuBar />
      <main className="fixed h-[calc(100%-30px)] mt-7 w-full">
        <Desktop />
      </main>
      <section className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full flex justify-center z-0">
        <Dock />
      </section>
    </>
  );
}

export default App;
