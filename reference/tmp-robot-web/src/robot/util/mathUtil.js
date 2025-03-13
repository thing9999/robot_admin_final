export const quaternionToYaw = (quaternion) => {
    try {
        const { w, x, y, z } = quaternion;
        const siny_cosp = 2 * (w * z + x * y);
        const cosy_cosp = 1 - 2 * (y * y + z * z);
        const yaw = Math.atan2(siny_cosp, cosy_cosp);
        return yaw;
    } catch (err) {
        console.log(`quaternionToYaw failed - ${err.message}`);
        return 0;
    }
}

export const yawToQuaternion = (yaw) => {
    const halfYaw = yaw / 2;
    const w = Math.cos(halfYaw);
    const z = Math.sin(halfYaw);
    return { w, x: 0, y: 0, z }
}

export const radianToDegree = (radian) => {
    return radian * (180 / Math.PI);
}

export const degreeToRadian = (degree) => {
    return degree * (Math.PI / 180);
}

export const convertPoseToEuler = (pose) => {
    try {
        const x = pose.position.x;
        const y = pose.position.y;
        const theta = quaternionToYaw(pose.orientation);
        return { x, y, theta }
    } catch (err) {
        console.log(`convertPoseToEuler failed ${err.message}`);
    }
}

export const convertEulerToPose = ({ x, y, theta }) => {
    const orientation = yawToQuaternion(theta);
    const pose = {
        position: {
            x,
            y,
            z: 0
        },
        orientation
    }
    return pose;
}