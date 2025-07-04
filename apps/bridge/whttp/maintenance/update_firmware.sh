#!/bin/bash

##########################################################

sudo -S date # to input password before run 1'st command line...

##########################################################
# color table
##########################################################
# Black        0;30     Dark Gray     1;30
# Red          0;31     Light Red     1;31
# Green        0;32     Light Green   1;32
# Brown/Orange 0;33     Yellow        1;33
# Blue         0;34     Light Blue    1;34
# Purple       0;35     Light Purple  1;35
# Cyan         0;36     Light Cyan    1;36
# Light Gray   0;37     White         1;37
##########################################################

LIGHT_BLUE='\033[1;34m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

OTA_PATH=/home/$USER/workspace

function turn_off_services() {
      echo -e " "
      echo -e "${GREEN}[ turn off AMR_enable_can service ]${NC}"
      echo -e " "
      echo -e "turn off AMR_enable_can.service..."
      sudo systemctl stop AMR_enable_can.service
      echo -e " "
      echo -e "${GREEN}[ turn off AMR_docker_micom service ]${NC}"
      echo -e " "
      echo -e "turn off AMR_docker_micom.service..."
      sudo systemctl stop AMR_docker_micom.service
      echo -e " "
      echo -e "${GREEN}[ turn off AMR_docker_navi service ]${NC}"
      echo -e " "
      echo -e "turn off AMR_docker_navi.service..."
      sudo systemctl stop AMR_docker_navi.service
      echo -e "wait 1 sec......" && sleep 1
}

function turn_on_services() {
      echo -e " "
      echo -e "${GREEN}[ start service (AMR_enable_can, AMR_docker_micom and AMR_docker_navi) ]${NC}"
      echo -e " "
      echo -e "start all service (AMR_enable_can.service, AMR_docker_micom.service and AMR_docker_navi.service)"
      sudo -S systemctl start AMR_enable_can.service
      sudo -S systemctl start AMR_docker_micom.service
      sudo -S systemctl start AMR_docker_navi.service
}

function wait_bootmode_for_download() {
      while true; do
            echo -e "${GREEN} $OTA_PATH/ota $1 set_bootmode 2 ${NC}"
            $OTA_PATH/ota $1 set_bootmode 2

            sleep 1

            echo -e "${GREEN} $OTA_PATH/ota $1 get_bootmode ${NC}"
            $OTA_PATH/ota $1 get_bootmode
            if [[ $? -ne 255 ]] ; then
                    echo -e "${GREEN} $1 success return... ${NC}"
                    break
            fi
            echo -e "${RED} $1 error return... retry... ${NC}"
      done
}

echo -e "${GREEN}==================================================================================================${NC}"
echo -e "${GREEN}update firmware.sh${NC}"
echo -e "${GREEN}==================================================================================================${NC}"
echo -e " "

RESULT=100

case $1 in
    service_off )
        echo -e " "
        echo -e "${GREEN}[ turn off all services ]${NC}"
        echo -e " "
        RESULT=100
        turn_off_services
    ;;
    service_on )
        echo -e " "
        echo -e "${GREEN}[ turn on all services ]${NC}"
        echo -e " "
        RESULT=100
        turn_on_services
    ;;
    mcu )
        echo -e " "
        echo -e "${GREEN}[ update mcu firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download mcu
        $OTA_PATH/ota mcu send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    motor1 )
        echo -e " "
        echo -e "${GREEN}[ update motor1 firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download motor
        $OTA_PATH/ota motor send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    motor2 )
        echo -e " "
        echo -e "${GREEN}[ update motor2 firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download motor2
        $OTA_PATH/ota motor2 send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    sensor_hub1 )
        echo -e " "
        echo -e "${GREEN}[ update sensor_hub1 firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download sensor_hub1
        $OTA_PATH/ota sensor_hub1 send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    sensor_hub2 )
        echo -e " "
        echo -e "${GREEN}[ update sensor_hub2 firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download sensor_hub2
        $OTA_PATH/ota sensor_hub2 send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    safety )
        echo -e " "
        echo -e "${GREEN}[ update safety firmware ]${NC}"
        echo -e " "
        wait_bootmode_for_download safety
        $OTA_PATH/ota safety send_file ./$2
        RESULT=$?
        echo -e "wait 3 sec......" && sleep 3
    ;;
    * )
        RESULT=100
        echo -e "$1 is wrong argument... (service_off, service_on, mcu, motor1, motor2, sensor_hub1, sensor_hub2 or safety)\n"
    ;;
esac

if [[ ${RESULT} -eq -1 ]] ; then
    echo -e " "
    echo -e "${RED}[ final command fail return... ]${NC}"
    echo -e " "
elif [[ ${RESULT} -eq 100 ]] ; then
    echo -e " "
    echo -e "${GREEN}[ done... ]${NC}"
    echo -e " "
else
    echo -e " "
    echo -e "${GREEN}[ mcu set_bootmode to normal ]${NC}"
    echo -e " "
    $OTA_PATH/ota mcu set_bootmode 1
    echo -e "wait 3 sec......" && sleep 3
fi

exit

