"use client";

import { useState, useEffect } from "react";

export interface OSInfo {
  isMac: boolean;
  modifierKey: "⌘" | "Ctrl";
  altKey: "⌥" | "Alt";
}

export function useOS(): OSInfo {
  const [os, setOs] = useState<OSInfo>({
    isMac: false,
    modifierKey: "Ctrl",
    altKey: "Alt",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const platform = window.navigator.platform.toLowerCase();
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isMac =
        platform.indexOf("mac") !== -1 ||
        userAgent.indexOf("mac") !== -1 ||
        userAgent.indexOf("ipad") !== -1 ||
        userAgent.indexOf("iphone") !== -1;

      setOs({
        isMac,
        modifierKey: isMac ? "⌘" : "Ctrl",
        altKey: isMac ? "⌥" : "Alt",
      });
    }
  }, []);

  return os;
}
