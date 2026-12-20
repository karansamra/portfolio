"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { CommandPaletteProps } from "./CommandPaletteDialog";

// The palette (cmdk + Radix dialog) is only downloaded the first time someone opens search,
// so it adds nothing to the initial JavaScript of any page.
const CommandPaletteDialog = dynamic(() => import("./CommandPaletteDialog"), { ssr: false });

type LoaderProps = Omit<CommandPaletteProps, "open" | "onOpenChange">;

/** Owns the open state and global triggers: Ctrl/Cmd+K and the `open-search` window event. */
export default function CommandPalette(props: LoaderProps) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setLoaded(true);
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("open-search", show);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", show);
    };
  }, []);

  if (!loaded) return null;
  return <CommandPaletteDialog {...props} open={open} onOpenChange={setOpen} />;
}
