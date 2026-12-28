// ===== useLockScroll.js: freezes the page behind a pop-up / menu =====
// Usage: useLockScroll(isOpen);   (true = page is frozen, false = page works normally)
//
// Phones (especially iPhones) ignore "overflow: hidden", so we use a stronger trick:
// 1) the page is pinned with position: fixed, so it can't move at all;
// 2) touch swipes are blocked everywhere EXCEPT inside the pop-up / menu itself.
// When the last pop-up closes, everything is put back and the page returns to the same spot.
import { useEffect } from "react";

let lockCount = 0;     // how many pop-ups want the page frozen right now (so two pop-ups never unlock each other)
let saved = null;      // the page's original styles + scroll position, put back at the end

// Swipes that START inside one of these are allowed (the pop-up's own scrolling row, the menu list...)
const ALLOWED = ".picker, .framer, .drawer, .preview";

function blockTouch(event) {
  if (!event.target.closest(ALLOWED)) {
    event.preventDefault();          // a swipe on the dark background does nothing
  }
}

function useLockScroll(locked) {
  useEffect(() => {
    if (!locked) return;

    if (lockCount === 0) {
      const html = document.documentElement;
      const body = document.body;
      saved = {
        y: window.scrollY, hash: location.hash,
        htmlOverflowY: html.style.overflowY,
        position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width,
      };
      html.style.overflowY = "scroll";                 // keeps the scrollbar space on computers, so the page doesn't jump sideways
      body.style.position = "fixed";                   // pin the page...
      body.style.top = -saved.y + "px";                // ...showing the same part it showed before
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
      document.addEventListener("touchmove", blockTouch, { passive: false });
    }
    lockCount += 1;

    return () => {                                     // runs when the pop-up closes
      lockCount -= 1;
      if (lockCount === 0 && saved) {
        const body = document.body;
        document.removeEventListener("touchmove", blockTouch);
        document.documentElement.style.overflowY = saved.htmlOverflowY;
        body.style.position = saved.position;
        body.style.top = saved.top;
        body.style.left = saved.left;
        body.style.right = saved.right;
        body.style.width = saved.width;
        window.scrollTo({ top: saved.hash === location.hash ? saved.y : 0, left: 0, behavior: "instant" });   // back to the same spot, with no smooth-scroll animation
        saved = null;
      }
    };
  }, [locked]);
}

export default useLockScroll;
