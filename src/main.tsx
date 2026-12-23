// StrictMode runs extra dev checks (double-invoking effects) to surface bugs early.
import { StrictMode } from "react";
// createRoot initializes the React 19 concurrent renderer on a DOM node.
import { createRoot } from "react-dom/client";
// Load the root App component.
import { App } from "./App";
// Load global Tailwind styles once at the entry point.
import "./index.css";

// Locate the mount node from index.html; non-null assertion lets it crash loudly if missing.
const rootElement = document.getElementById("root")!;

// Mount the React tree into the DOM; omitting render leaves the page blank.
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
