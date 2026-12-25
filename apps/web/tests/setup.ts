import { configure } from "@testing-library/react";
import { afterEach } from "vitest";

import { installViewport, resetViewport } from "./viewport";

/**
 * What jsdom does not implement and the screens rely on.
 *
 * jsdom has the dialog element but neither showModal nor close. In a browser those also make
 * the page behind inert, keep focus inside and close on Esc; here they only open and close,
 * which is all a test of what a dialog holds and where focus goes afterwards can observe.
 */
if (typeof HTMLDialogElement.prototype.showModal !== "function") {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement): void {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement): void {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}

// jsdom has no matchMedia either. Every test starts on a desktop-wide window, and one that
// narrows it gets the width back afterwards.
installViewport();
afterEach(resetViewport);

// How long findBy and waitFor wait: 1 s by default, which the first screen of a file can
// outlast with every worker busy. Raised for the reason testTimeout is in vite.config.ts: the
// limit is there to catch a hang, not to time anything.
configure({ asyncUtilTimeout: 5_000 });
