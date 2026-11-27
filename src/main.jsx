import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";

/* Pick a version with ?v= in the address. Each one loads on its own.
   3: Home with one agent per row (default)
   2: Home with Top agents and Live activity in two columns
   1: Home with the agent cards and Live activity below
   claims: the Claims prototype the others started from */
const VERSIONS = {
  "3": () => import("./prototypes/Home3.jsx"),
  "2": () => import("./prototypes/Home2.jsx"),
  "1": () => import("./prototypes/Home1.jsx"),
  claims: () => import("./prototypes/ClaimsShell.jsx"),
};
const v = new URLSearchParams(window.location.search).get("v") || "3";
const App = lazy(VERSIONS[v] || VERSIONS["3"]);

createRoot(document.getElementById("root")).render(
  <Suspense fallback={null}>
    <App />
  </Suspense>
);
