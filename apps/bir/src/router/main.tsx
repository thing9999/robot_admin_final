import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { Configuration } from "../page/configuration/";
import { DiagnosisMain } from "../page/diagnosis";
import { UpdateMain } from "../page/update";
import { MapsMain } from "../page/maps";
import { DotMap } from "../page/dotmap";
import { Playground } from "../page/playground";
import { Home } from "../page/home";
import { Slam } from "../page/slam";

export const routes = createBrowserRouter([
  {
    path: "/",
    // element: <Home />,
    children: [
      {
        path: "/",
        element: <App />,
        children: [{ path: "/" }],
      },
      {
        path: "slam",
        element: <App />,
        children: [{ path: "", element: <Slam /> }],
      },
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
        path: "map",
        element: <App />,
        children: [{ path: "editor", element: <DotMap /> }],
      },
    ],
  },
  {
    path: "/pg",
    element: <Playground />,
  },
]);
