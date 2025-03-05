import { createBrowserRouter } from "react-router";
import App from "../page/App";
import { YamlConfig } from "../page/yaml/config";
import { YamlEditor } from "../page/yaml/editor";
import { DotMap } from "../page/dotmap";

export const routes = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "/dot", element: <DotMap /> },
      { path: "/yaml", element: <YamlConfig /> },
      { path: "/editor", element: <YamlEditor /> },
    ],
  },
]);
