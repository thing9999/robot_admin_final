import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { routes } from "./router/main";
import "./assets/normalize.css";

createRoot(document.getElementById("root")!).render(
  <RouterProvider
    router={routes}
    // fallbackElement={<div>Loading...</div>}
  />
);
