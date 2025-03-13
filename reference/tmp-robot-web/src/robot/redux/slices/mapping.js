const SET_TF = "SET_TF";
const SET_SCAN = "SET_SCAN";

export const setTf = tf => ({ type: SET_TF, tf });
export const setScan = scan => ({ type: SET_SCAN, scan });

const initialState = {
  tf: undefined,
  scan: undefined,
};

const mapping = (state = initialState, action) => {
  switch (action.type) {
    case SET_TF:
      return {
        ...state,
        tf: action.tf
      }
    case SET_SCAN:
      return {
        ...state,
        scan: action.scan
      }
    default:
      return state;
  }
}

export default mapping;