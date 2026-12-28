import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/600-italic.css";
import "@fontsource/poppins/700-italic.css";
import "@fontsource-variable/lora/wght.css";
import "@fontsource-variable/lora/wght-italic.css";
import "@fontsource-variable/noto-sans-ethiopic/wght.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App.jsx";
import "./index.css";
createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);

// browser toolbar color follows the theme
document
  .querySelector('meta[name="theme-color"]')
  ?.setAttribute(
    "content",
    `rgb(${getComputedStyle(document.documentElement).getPropertyValue("--primary").trim().split(" ").join(",")})`,
  );
