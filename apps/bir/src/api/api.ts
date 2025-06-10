import axiosInstance from "./axiosInstance";

/**
 * valkey key 값 return
 * @param key
 * @returns
 */
export const getStatus = async (key: string) => {
  try {
    const response = await axiosInstance.get(`/get/${key}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * valkey key 값 set
 * @param data
 * @returns
 */
export const setStatus = async (data: any) => {
  try {
    const response = await axiosInstance.post("/set", data);
    return response.data;
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
};

/**
 * Micom Log 추출
 * @param startDate
 * @param endDate
 * @returns
 */
export const getMicomLogs = async (startDate: any, endDate: any) => {
  try {
    const response = await axiosInstance.get("/getMicomLogs", {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * Navi Log 추출
 * @param startDate
 * @param endDate
 * @returns
 */
export const getNaviLogs = async (startDate: any, endDate: any) => {
  try {
    const response = await axiosInstance.get("/getNaviLogs", {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * ZIP 파일 다운로드
 * @param flag
 * @param filePaths
 */
export const zipDownload = async (flag: string, paths: string[]) => {
  try {
    const response = await axiosInstance.post(
      "/zipDownload",
      { flag, paths },
      {
        responseType: "blob",
        // timeout: 30000, // 타임아웃 30초로 증가
      }
    );
    // ZIP 파일 이름 설정
    const zipName = flag === "micom" ? "micomLog.zip" : "naviLog.zip";

    // Blob 데이터를 파일로 다운로드
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", zipName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log("Download successful");
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const readFile = async (filePath: string) => {
  try {
    const response = await axiosInstance.get("/readFile", {
      params: { filePath },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const readFolder = async (folderPath: string, extension: string) => {
  try {
    const response = await axiosInstance.get("/readFolder", {
      params: { folderPath, extension },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const deleteFile = async (filePath: string) => {
  try {
    const response = await axiosInstance.get("/deleteFile", {
      params: { filePath },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * yaml 파일 읽기
 * @param filePath
 * @returns
 */
export const readConfig = async (filePath: string, fileName: string) => {
  try {
    const response = await axiosInstance.get("/readConfig", {
      params: { filePath, fileName },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * yaml 파일 쓰기(생성)
 * @param filePath
 * @param fileName
 * @param data
 * @returns
 */
export const writeConfig = async (
  filePath: string,
  fileName: string,
  jsonData: Object
) => {
  try {
    const response = await axiosInstance.post("/writeConfig", {
      filePath,
      fileName,
      jsonData,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

export const fileDownload = async (filePath: string, fileName: string) => {
  try {
    const response = await axiosInstance.get("/fileDownload", {
      params: {
        filePath,
        fileName,
      },
      responseType: "blob", // 파일 다운로드를 위해 blob 타입으로 설정
    });
    // Blob을 사용하여 파일 다운로드
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};
