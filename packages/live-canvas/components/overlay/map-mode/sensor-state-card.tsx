import { Card } from "../card";

/**
 * 센서 상태 카드 컴포넌트
 * LiDAR, 카메라, 오도메트리 센서의 상태를 표시합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {any} props.sensorState - 센서 상태 정보
 * @returns {JSX.Element} 센서 상태 카드 컴포넌트
 */
export const SensorStateCard = ({ sensorState }: { sensorState: any }) => (
  <Card style={{}}>
    <h3>Sensor State</h3>
    <p>
      LiDAR data: {sensorState?.status?.lidar?.scan ? "true" : "false"} /{" "}
      {sensorState?.status?.lidar?.rear_scan ? "true" : "false"}
    </p>
    <p>
      Camera data: {sensorState?.status?.camera ? "true" : "false"} /{" "}
      {sensorState?.status?.lidar?.head_camera ? "true" : "false"}
    </p>
    <p>Odometry data: {sensorState?.status?.odometry ? "true" : "false"}</p>
  </Card>
);
