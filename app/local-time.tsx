"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/** A time shown in the viewer's own time zone (UTC until the page has loaded). */
export function LocalTime({ iso }: { iso: string }) {
  const inBrowser = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const date = new Date(iso);
  return (
    <time dateTime={iso}>
      {inBrowser
        ? date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
        : `${iso.slice(0, 16).replace("T", " ")} UTC`}
    </time>
  );
}
