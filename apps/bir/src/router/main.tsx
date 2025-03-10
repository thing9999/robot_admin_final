import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { YamlEditor } from "../page/yaml/editor";
import { DotMap } from "../page/dotmap";
import Topic from "../page/topic";

export const routes = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        path: "topic",
        element: <Topic />,
        children: [{ path: "yaml", element: <YamlConfig /> }],
      },
      {
        path: "/map",
        element: <App />,
        children: [{ path: "editor", element: <YamlEditor /> }],
      },
    ],
  },
]);
