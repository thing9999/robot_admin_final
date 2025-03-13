/* eslint-disable no-unused-vars */
import { createSlice } from '@reduxjs/toolkit';
import axios from '../../util/axios';
//
import { dispatch } from '../store';

export const GET_LOG_LIST = "GET_LOG_LIST";

export const getLogList = logList => ({ type: GET_LOG_LIST, logList });

const initialState = {
    logList: undefined,
};

const _getLogList = async () => {
    console.log("getLogList()");
    const response = await axios.get('/api/logs');
    console.log("response", response.data);
    return response.data.logs;
};

const log = (state = initialState, action) => {
    switch (action.type) {
        case GET_LOG_LIST:
            const r = _getLogList();
            return {
                ...state,
                logList: r
            }
        default:
            return state;
    }
}

export default log;

