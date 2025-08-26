import { Checkbox } from "antd";
import { scanDataSWAtom } from "../../../state/display";
import { useAtom } from "jotai";
import { useEffect } from "react";
import { Card } from "../card";

/**
 * 스캔 스위치 카드 컴포넌트
 * 스캔 데이터의 가시성을 제어하는 체크박스들을 제공합니다.
 * @returns {JSX.Element} 스캔 스위치 카드 컴포넌트
 */
export const ScanSwCard = () => {
  const [scanSw, setScanSw] = useAtom(scanDataSWAtom);

  useEffect(() => {
    console.log(scanSw);
  }, [scanSw]);

  const checkBoxProps = (scanDataKey: string, ssw: any, cb?: any) => {
    const onChecked = (flag: boolean, key: string) => {
      setScanSw({ ...ssw, [key]: flag });
    };
    return {
      defaultChecked: ssw[scanDataKey],
      onChange: (e) => {
        onChecked(e.target.checked, scanDataKey);
        cb(e);
      },
      // value: ssw[scanDataKey],
    };
  };

  return (
    <>
      <Card style={{}}>
        <h3>Visibility view</h3>
        <Checkbox
          {...checkBoxProps("scanAll", scanSw, (e) => {
            setScanSw({
              ...scanSw,
              front: e.target.checked,
              rear: e.target.checked,
              submap: e.target.checked,
            });
          })}
        />
        &nbsp;Show scan <br />
        <Checkbox
          {...checkBoxProps("rear", scanSw)}
          // defaultCheck={scanSw.rear}
        />
        &nbsp;Show rear <br />
        <Checkbox {...checkBoxProps("front", scanSw)} /> Show front <br />
        <Checkbox {...checkBoxProps("submap", scanSw)} /> Show submap <br />
        <Checkbox {...checkBoxProps("mousePosition", scanSw)} /> Show
        MousePosition scan
        <br />
        {/* <Checkbox /> Show Refence poses scan <br /> */}
        {/* <Checkbox /> Show frames <br /> */}
        {/* <Checkbox /> Show submap <br /> */}
        {/* <Checkbox /> Show reflectors <br /> */}
        {/* <Checkbox /> Show <br /> */}
      </Card>
    </>
  );
};
