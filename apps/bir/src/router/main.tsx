import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { Configuration } from "../page/configuration/";
import { DiagnosisMain } from "../page/diagnosis";
import { UpdateMain } from "../page/update";
import { MapsMain } from "../page/maps";
import { Dashboard } from "../page/dashboard";
import { Playground } from "../page/playground";
import { Routesx } from "../page/routesx";

export const routes = createBrowserRouter([
  {
    path: "/",
    // element: <App />,
    children: [
      // {
      //   path: "/",
      //   element: <App />,
      //   children: [{ path: "", element: "" }],
      // },

      {
        path: "topic",
        element: <App />,
        children: [{ path: "yaml", element: <YamlConfig /> }],
      },
      {
        path: "configuration",
        element: <App />,
        children: [{ path: "", element: <Configuration /> }],
      },
      {
        path: "diagnosis",
        element: <App />,
        children: [{ path: "", element: <DiagnosisMain /> }],
      },
      {
        path: "update",
        element: <App />,
        children: [{ path: "", element: <UpdateMain /> }],
      },
      {
        path: "maps",
        element: <App />,
        children: [{ path: "", element: <MapsMain /> }],
      },
      {
        path: "dashboard",
        element: <App />,
        children: [{ path: "", element: <Dashboard /> }],
      },
      {
        path: "routes",
        element: <App />,
        children: [{ path: "", element: <Routesx /> }],
      },
      // {
      //   path: "navi",
      //   element: <App />,
      //   children: [{ path: "", element: <Navi /> }],
      // },

      //routes
    ],
  },
  {
    path: "/pg",
    element: <Playground />,
  },
]);
