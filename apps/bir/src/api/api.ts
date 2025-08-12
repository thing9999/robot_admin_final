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

export const readFolder = async (
  folderPath: string,
  sh: string,
  extension: string
) => {
  try {
    const response = await axiosInstance.get("/readFolder", {
      params: { folderPath, sh, extension },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

/**
 * 파일 삭제
 * @param filePath
 * @returns
 */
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
 * 폴더와 그 하위 모두 삭제
 * @param path
 * @returns
 */
export const deleteFolder = async (path: string) => {
  try {
    const response = await axiosInstance.get("/deleteFolder", {
      params: { path },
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

/**
 * env 파일을 생성
 * @param filePath
 * @param fileName
 * @param jsonData
 * @returns
 */
export const writeEnv = async (
  filePath: string,
  fileName: string,
  jsonData: Object
) => {
  try {
    const response = await axiosInstance.post("/writeEnv", {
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

/**
 * dat 파일 리스트 추출
 * @returns
 */
export const getDatFiles = async () => {
  try {
    const response = await axiosInstance.get("/getDatFiles");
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

/**
 * 파일 업로드
 * @param files - 업로드할 파일 배열
 * @returns 업로드된 파일 정보
 */
export const uploadFiles = async (files: File[]) => {
  try {
    if (!files || files.length === 0) {
      throw new Error("No files selected");
    }
    // 유효한 파일만 필터링
    const validFiles = files.filter((file, index) => {
      if (!(file instanceof File)) {
        console.error(`Invalid file object at index ${index}:`, file);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      throw new Error("No valid files selected");
    }

    const formData = new FormData();
    validFiles.forEach((file, index) => {
      // MIME 타입이 없으면 기본값 설정
      const fileWithType = file.type
        ? file
        : new File([file], file.name, { type: "application/x-yaml" });
      formData.append("files", fileWithType);
    });

    const response = await axiosInstance.post("/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 60000,
    });

    return response.data;
  } catch (error: any) {
    console.error("Error uploading files:", error);
    if (error.response) {
      console.error("Server response:", error.response.data);
      throw new Error(error.response.data?.message || "File upload failed");
    } else if (error.request) {
      console.error("No response received:", error.request);
      throw new Error("No response from server");
    } else {
      console.error("Error:", error.message);
      throw error;
    }
  }
};

/**
 * Config 폴더 또는 Example Config 폴더의 모든 파일을 ZIP으로 다운로드
 * @param flag - 'config' 또는 'example-config'
 */
export const zipConfigDownload = async (flag: string) => {
  try {
    const response = await axiosInstance.get("/zipConfig", {
      params: { flag },
      responseType: "blob",
    });

    // ZIP 파일 이름 설정
    const zipName =
      flag === "example" ? "exampleConfigFiles.zip" : "configFiles.zip";

    // Blob 데이터를 파일로 다운로드
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", zipName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log(`${flag} files downloaded successfully`);
  } catch (error) {
    console.error(`Error downloading ${flag} files:`, error);
    throw error;
  }
};

/**
 * 서비스 실행
 * @param serviceName
 * @returns
 */
export const serviceExecute = async (serviceName: string) => {
  try {
    const response = await axiosInstance.get("/serviceExecute", {
      params: { serviceName },
      timeout: 100000,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};
