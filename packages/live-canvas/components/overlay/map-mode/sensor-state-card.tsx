import { Card } from "../card";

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
