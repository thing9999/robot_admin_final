#!/bin/bash
IMAGE_NAME="lgecloudroboticstask/amr-unified-micom:latest"
CONTAINER_NAME="micom_container"
IMAGE_TAR_PATH="/home/$USER/update_firmware"
IMAGE_TAR_NAME="$1"

echo "Stopping and removing existing container..."
docker stop $CONTAINER_NAME
docker rm $CONTAINER_NAME

echo "Loading new image..."
docker load -i $IMAGE_TAR_PATH/$IMAGE_TAR_NAME

echo "creating new container..."
docker create -it \
--name $CONTAINER_NAME \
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
--volume /home/drobot/workspace/localData/config:/ws/localData/config \
${IMAGE_NAME} \
/bin/bash -c "/ws/start_sh/bringup_joy_all.sh & /ws/start_sh/bringup_micom_manager.sh"

echo "Starting new container..."
docker start $CONTAINER_NAME

echo "Container updated successfully!"
