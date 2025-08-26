import { Card } from "../card";
import { ScanSw } from "../toolbox/scan-sw";

/**
 * 스캔 스위치 카드 컴포넌트
 * 스캔 기능을 제어하는 스위치를 포함한 카드를 제공합니다.
 * @returns {JSX.Element} 스캔 스위치 카드 컴포넌트
 */
export const ScanSwCard = () => (
  <Card style={{ height: "80px" }}>
    <ScanSw />
  </Card>
);
