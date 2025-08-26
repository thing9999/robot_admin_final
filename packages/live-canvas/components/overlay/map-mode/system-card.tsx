import { Card } from "../card";

/**
 * 시스템 상태 카드 컴포넌트
 * 시스템의 상태, HDD, CPU, RAM 사용률을 표시합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {any} props.systemStatus - 시스템 상태 정보
 * @returns {JSX.Element} 시스템 상태 카드 컴포넌트
 */
export const SystemCard = ({ systemStatus }: { systemStatus: any }) => (
  <Card style={{}}>
    <h3>System</h3>
    <p>state: {systemStatus?.state}</p>
    <p>hdd: {Number(systemStatus?.hdd).toFixed(2)} %</p>
    <p>cpu: {Number(systemStatus?.cpu).toFixed(2)} %</p>
    <p>ram: {Number(systemStatus?.mem).toFixed(2)} %</p>
  </Card>
);
