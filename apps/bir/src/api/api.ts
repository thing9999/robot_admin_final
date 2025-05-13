import axiosInstance from "./axiosInstance";

export const getStatus = async (key: string) => {
  try {
    const response = await axiosInstance.get(`/get/${key}`);
    console.log("response ::::::::::::: @@@@ ", response);
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const setStatus = async (data: any) => {
  try {
    const response = await axiosInstance.post("/set", data);
    return response.data;
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
};

export const getLogs = async (startDate: any, endDate: any) => {
  try {
    console.log("api.getLogs :::::: 실행");
    const response = await axiosInstance.get("/getLogs", {
      params: {
        startDate,
        endDate,
      },
    });
    console.log("getLogs.response ::::::::::::: ", response);
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const getNaviLogs = async (startDate: any, endDate: any) => {
  try {
    console.log("api.getNaviLogs :::::: 실행");
    const response = await axiosInstance.get("/getNaviLogs", {
      params: {
        startDate,
        endDate,
      },
    });
    console.log("getLogs.response ::::::::::::: ", response);
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};
