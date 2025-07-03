import { Card } from "../card";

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
