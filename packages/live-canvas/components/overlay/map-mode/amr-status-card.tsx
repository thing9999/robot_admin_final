import { Card } from "../card";

/**
 * AMR 상태 카드 컴포넌트
 * 로봇의 위치와 속도 정보를 표시합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {any} props.robotPosition - 로봇 위치 정보
 * @param {any} props.robotVelocity - 로봇 속도 정보
 * @returns {JSX.Element} AMR 상태 카드 컴포넌트
 */
export const AmrStatusCard = ({
  robotPosition,
  robotVelocity,
}: {
  robotPosition: any;
  robotVelocity: any;
}) => (
  <Card style={{}}>
    <h3>AMR status</h3>
    <p>Pose:</p>
    <p>-x: {Number(robotPosition?.x).toFixed(2)}</p>
    <p>-y: {Number(robotPosition?.y).toFixed(2)}</p>
    <p>-yaw: {Number(robotPosition?.yaw).toFixed(2)}</p>
    <p>Velocity:</p>
    <p>-x: {Number(robotVelocity.vx).toFixed(2)}</p>
    <p>-y: {Number(robotVelocity.vy).toFixed(2)}</p>
    <p>-yaw: {Number(robotVelocity.vyaw).toFixed(2)}</p>
  </Card>
);
