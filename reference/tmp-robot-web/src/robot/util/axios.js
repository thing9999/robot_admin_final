import axios from 'axios';

// console.log(`[axios] baseURL=${process.env.REACT_APP_REST_API_URL}`);

const axiosInstance = axios.create({ baseURL: process.env.REACT_APP_REST_API_URL });

/* 
//--- see src/auth/utils.js/setSession instead
axiosInstance.interceptors.request.use(
    config => {
        config.headers['database_name'] = 'brohms_db';
        // config.baseURL=[process.env.REACT_APP_REST_API_URL](process.env.REACT_APP_REST_API_URL)
        return config;
    },
    (error) => Promise.reject(error)
);
 */

// axiosInstance.interceptors.response.use(
//     (response) => response,
//     // (error) => Promise.reject((error.response && error.response.data) || `axios failed ${axiosInstance.defaults.baseURL}`)
//     (error) => Promise.reject(error)
// );

export default axiosInstance;
