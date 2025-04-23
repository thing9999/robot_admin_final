import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { Configulation } from "../page/configulation/";
import { DotMap } from "../page/dotmap";
import { Playground } from "../page/playground";
import { Home } from "../page/home";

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
        path: "topic",
        element: <App />,
        children: [{ path: "yaml", element: <YamlConfig /> }],
      },
      {
        path: "conf",
        element: <App />,
        children: [{ path: "configulation", element: <Configulation /> }],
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
