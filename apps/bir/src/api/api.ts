import axiosInstance from "./axiosInstance";

export const getStatus = async (key: string) => {
  try {
    const response = await axiosInstance.get(`/get/${key}`);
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
