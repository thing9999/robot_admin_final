import axios from "axios";

const axiosInstance = axios.create({
  // baseURL: import.meta.env.VITE_SERVER_HOST_ADDR, // API의 기본 URL
  baseURL: "http://10.231.181.246:3003", // API의 기본 URL
  // baseURL: "http://localhost:3003", // API의 기본 URL
  timeout: 1000000, // 요청 타임아웃 (1000초)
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

// 응답 인터셉터
axiosInstance.interceptors.response.use(
  (response) => {
    // 응답 데이터가 없는 경우 alert 실행
    if (!response.data) {
      alert("응답 데이터가 없습니다.");
    }
    return response;
  },
  (error) => {
    // 에러 처리
    if (error.response?.status === 401) {
      console.error("노드 서버 연결 에러");
    }
    if (error.response?.status === 404) {
      console.error("NOT FOUND");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
