import "@fontsource-variable/manrope/wght.css";
import "@ohhike/design-tokens/css";
import "@ohhike/ui/styles.css";
import "./styles/global.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Ohhike landing root element was not found.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
