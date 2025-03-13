export const SET_LOCAL_VIDEO_TYPE = "MEDIA/SET_LOCAL_VIDEO_TYPE";
export const SET_ENABLE_LOCAL_AUDIO = "MEDIA/SET_ENABLE_LOCAL_AUDIO";
export const SET_ENABLE_BACKGROUND_ANIMATION = "MEDIA/SET_ENABLE_BACKGROUND_ANIMATION";
export const SET_ENABLE_VIDEO_CHAT_UI = "MEDIA/SET_ENABLE_VIDEO_CHAT_UI";
export const SET_LOCAL_STREAM = "MEDIA/SET_LOCAL_STREAM";
export const SET_NUM_PARTICIPANTS = "MEDIA/SET_NUM_PARTICIPANTS";
export const SET_PEER_ID_TO_REMOVE = "MEDIA/SET_PEER_ID_TO_REMOVE";

export const setLocalVideoType = localVideoType => ({ type: SET_LOCAL_VIDEO_TYPE, localVideoType });
export const setEnableLocalAudio = enableLocalAudio => ({ type: SET_ENABLE_LOCAL_AUDIO, enableLocalAudio });
export const setEnableBackgroundAnimation = enableBackgroundAnimation => ({ type: SET_ENABLE_BACKGROUND_ANIMATION, enableBackgroundAnimation });
export const setEnableVideoChatUI = enableVideoChatUI => ({ type: SET_ENABLE_VIDEO_CHAT_UI, enableVideoChatUI });
export const setLocalStream = localStream => ({ type: SET_LOCAL_STREAM, localStream });
export const setNumParticipants = participants => ({ type: SET_NUM_PARTICIPANTS, participants });
export const setPeerIdToRemove = peerIdToRemove => ({ type: SET_PEER_ID_TO_REMOVE, peerIdToRemove });

if (localStorage.getItem("brohmsLocalVideoType") === null) {
  window.location.search.replace(/[?&]+([^=&]+)=([^&]*)/gi,
    (str, key, value) => {
      if (key === 'role' && value === 'robot') {
        localStorage.setItem('brohmsLocalVideoType', 'robot');
      }
    }
  );
}


localStorage.getItem('brohmsLocalVideoType') === null && localStorage.setItem('brohmsLocalVideoType', 'webcam');
localStorage.getItem("brohmsEnableBackgroundAnimation") === null && localStorage.setItem("brohmsEnableBackgroundAnimation", "yes");
localStorage.getItem("brohmsEnablevideochatui") === null && localStorage.setItem("brohmsEnablevideochatui", "no");
localStorage.getItem("brohmsEnablelocalaudio") === null && localStorage.setItem("brohmsEnablelocalaudio", "no");


const initialState = {
  localVideoType: localStorage.getItem("brohmsLocalVideoType"),
  enableBackgroundAnimation: localStorage.getItem("brohmsEnableBackgroundAnimation") === "yes",
  enableLocalAudio: localStorage.getItem("brohmsEnablelocalaudio") === "yes",
  enableVideoChatUI: localStorage.getItem("brohmsEnablevideochatui") === "yes",
  localStream: undefined,
  participants: 0,
  peerIdToRemove: undefined
};

const media = (state = initialState, action) => {
  switch (action.type) {
    case SET_LOCAL_VIDEO_TYPE:
      localStorage.setItem("brohmsLocalVideoType", action.localVideoType);
      return {
        ...state,
        localVideoType: action.localVideoType
      }
    case SET_ENABLE_BACKGROUND_ANIMATION:
      localStorage.setItem("brohmsEnableBackgroundAnimation", action.enableBackgroundAnimation ? "yes" : "no");
      return {
        ...state,
        enableBackgroundAnimation: action.enableBackgroundAnimation
      }
    case SET_ENABLE_LOCAL_AUDIO:
      localStorage.setItem("brohmsEnablelocalaudio", action.enableLocalAudio ? "yes" : "no");
      return {
        ...state,
        enableLocalAudio: action.enableLocalAudio
      }
    case SET_ENABLE_VIDEO_CHAT_UI:
      localStorage.setItem("brohmsEnablevideochatui", action.enableVideoChatUI ? "yes" : "no");
      return {
        ...state,
        enableVideoChatUI: action.enableVideoChatUI
      }
    case SET_LOCAL_STREAM:
      return {
        ...state,
        localStream: action.localStream
      }
    case SET_NUM_PARTICIPANTS:
      return {
        ...state,
        participants: action.participants
      }
    case SET_PEER_ID_TO_REMOVE:
      return {
        ...state,
        peerIdToRemove: action.peerIdToRemove
      }
    default:
      return state;
  }
}

export default media;