import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
} from "../../state/path-persist";
import PathForm from "../path-form";

export const RouteMode = memo(() => {
  const [pathData, setPathData] = useAtom(PathListAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);

  return <>{pathData.length !== 0 && <PathForm data={pathData} />}</>;
});
