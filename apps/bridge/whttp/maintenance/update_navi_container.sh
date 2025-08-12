#!/bin/bash
IMAGE_NAME="lgecloudroboticstask/amr-unified-navi:latest"
CONTAINER_NAME="navi_container"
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
--user drobot \
--workdir /home/drobot \
--network host \
--ipc host \
--privileged \
--restart always \
--log-driver json-file \
--log-opt max-size=10m \
--log-opt max-file=2 \
--env DISPLAY=$DISPLAY \
--env ROS_DOMAIN_ID=222 \
--env-file /home/$(id -un)/workspace/localData/env/amr_container.env \
--env-file /home/$(id -un)/workspace/localData/env/navi_container.env \
--volume /tmp/.X11-unix:/tmp/.X11-unix:rw \
--volume /tmp/.docker.xauth:/tmp/.docker.xauth:rw \
--volume /home/$(id -un)/.Xauthority:/home/drobot/.Xauthority:rw \
--volume /etc/timezone:/etc/timezone:ro \
--volume /etc/localtime:/etc/localtime:ro \
--volume /dev:/dev \
--volume /home/$(id -un)/.ros:/home/drobot/.ros \
--volume /home/$(id -un)/workspace/localData:/home/drobot/workspace/localData \
--volume /home/$(id -un)/workspace/navi_ws/src:/home/drobot/workspace/navi_ws/src \
${IMAGE_NAME} \
/bin/bash -c "launch_uiman.sh & launch_slam.sh & launch_gpos.sh & launch_navi.sh"

#--env DISPLAY=localhost:10.0 \
echo "Starting new container..."
docker start $CONTAINER_NAME

echo "Container updated successfully!"
