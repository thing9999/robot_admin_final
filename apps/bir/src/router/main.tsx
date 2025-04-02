import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { Configulation } from "../page/configulation/";
import { YamlEditor } from "../page/yaml/editor";
import { DotMap } from "../page/dotmap";
import { Topic } from "../page/topic";
import { Playground } from "../page/playground";

export const routes = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        path: "conf",
        element: <App />,
        children: [{ path: "configulation", element: <Configulation /> }],
      },
      {
        path: "topic",
        element: <App />,
        children: [{ path: "yaml", element: <YamlConfig /> }],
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
