import axios from "axios";

const axiosInstance = axios.create({
  // baseURL: import.meta.env.VITE_SERVER_HOST_ADDR, // API의 기본 URL
  baseURL: "http://10.231.181.246:3003", // API의 기본 URL
  timeout: 10000, // 요청 타임아웃 (10초)
  headers: {
    "Content-Type": "application/json",
    // 필요 시 인증 토큰 추가
    // 'Authorization': `Bearer ${token}`,
  },
});

// 요청 인터셉터 (선택 사항)
axiosInstance.interceptors.request.use(
  (config) => {
    // 요청 전에 수행할 작업 (예: 토큰 추가)
    // const token = localStorage.getItem("token");
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 (선택 사항)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // 에러 처리 (예: 401 Unauthorized)
    if (error.response?.status === 401) {
      // 로그아웃 처리 또는 토큰 갱신 로직
      console.error("Unauthorized, redirecting to login...");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
