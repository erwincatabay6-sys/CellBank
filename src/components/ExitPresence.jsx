import { createContext, useContext, useLayoutEffect, useState } from "react";

const ExitingContext = createContext(false);
const exitDuration = 150;

export function useExitProps() {
  const exiting = useContext(ExitingContext);
  return { "data-exiting": exiting || undefined, inert: exiting || undefined };
}

export default function ExitPresence({ open, children, enabled = true, inline = false }) {
  const [lastContent, setLastContent] = useState(null);
  const visible = enabled && open;

  if (visible && children !== lastContent) {
    setLastContent(children);
  }

  const reducedMotion = "(prefers-reduced-motion: reduce)";
  const exiting = enabled && !open && lastContent !== null && !window.matchMedia(reducedMotion).matches;

  useLayoutEffect(() => {
    if (visible || lastContent === null) return;
    if (!exiting) {
      setLastContent(null);
      return;
    }

    const finish = () => setLastContent(null);
    const timer = window.setTimeout(finish, exitDuration);
    const motion = window.matchMedia(reducedMotion);
    motion.addEventListener("change", finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", finish);
    };
  }, [visible, lastContent, exiting]);

  const content = visible ? children : exiting ? lastContent : null;
  if (content === null) return null;

  return (
    <ExitingContext.Provider value={exiting}>
      {inline ? (
        <div className="motion-region" data-exiting={exiting || undefined} inert={exiting || undefined}>
          {content}
        </div>
      ) : content}
    </ExitingContext.Provider>
  );
}
