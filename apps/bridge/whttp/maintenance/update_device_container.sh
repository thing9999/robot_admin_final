#!/bin/bash
IMAGE_NAME="lgecloudroboticstask/unified-device-bringup:latest"
CONTAINER_NAME="device_bringup_container"
IMAGE_TAR_PATH="/home/$USER/update_firmware"
IMAGE_TAR_NAME="$1"

echo "Stopping and removing existing container..."
docker stop $CONTAINER_NAME
docker rm $CONTAINER_NAME

echo "Loading new image..."
docker load -i $IMAGE_TAR_PATH/$IMAGE_TAR_NAME

echo "creating new container..."
docker create -it \
--name device_bringup_container \
--user root \
--workdir /ws \
--network host \
--privileged \
--restart always \
--env DISPLAY=$DISPLAY \
--env QT_X11_NO_MITSHM=1 \
--env ROS2_SOURCE_PATH=/opt/ros/humble \
--env HOME_PATH=/home/$USER \
--env RMW_IMPLEMENTATION=rmw_cyclonedds_cpp \
--env ROS_LOCALHOST_ONLY=1 \
--env ROS_DOMAIN_ID=222 \
--env ROS_LOG_DIR=$HOME_PATH/.ros/log \
--volume /tmp/.X11-unix:/tmp/.X11-unix:rw \
--volume /tmp/.docker.xauth:/tmp/.docker.xauth:rw \
--volume /etc/timezone:/etc/timezone:ro \
--volume /etc/localtime:/etc/localtime:ro \
--volume /dev:/dev \
--volume /home/drobot/.ros:/root/.ros \
--volume /home/drobot/workspace/share_dir:/ws/share_dir \
${IMAGE_NAME} \
/bin/bash -c ". /ws/device_bringup_ws/install/setup.bash && ros2 launch amr_device_bringup amr_device_bringup.launch.py"

echo "Starting new container..."
docker start $CONTAINER_NAME

echo "Container updated successfully!"