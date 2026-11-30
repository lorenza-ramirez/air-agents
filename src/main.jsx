import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";

/* The latest prototype (Home 3) answers these addresses:
     /onboarding  the onboarding landing (also /)
     /claims      the Claims page, agents not set up, no onboarding first
     /hub         the Hub, agents already set up
   Older versions are still there with ?v= in the address:
     ?v=2, ?v=1, and ?v=claims for the Claims prototype the others started from */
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
