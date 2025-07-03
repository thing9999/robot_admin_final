import { Card } from "../card";

export const SystemCard = ({ systemStatus }: { systemStatus: any }) => (
  <Card style={{}}>
    <h3>System</h3>
    <p>state: {systemStatus?.state}</p>
    <p>hdd: {Number(systemStatus?.hdd).toFixed(2)} %</p>
    <p>cpu: {Number(systemStatus?.cpu).toFixed(2)} %</p>
    <p>ram: {Number(systemStatus?.mem).toFixed(2)} %</p>
  </Card>
);
