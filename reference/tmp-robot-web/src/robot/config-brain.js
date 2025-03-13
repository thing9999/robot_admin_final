export const MQTT_TOPIC_BRAIN_TO_ROBOT = "/topic_brain_to_robot";
export const MQTT_TOPIC_ROBOT_TO_BRAIN = "/topic_robot_to_brain";

//--------------------- AI Networks Url ---------------------//
export const URL = {
	MEDIAPIPE: {
		VISION: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm",
		GESTURE_RECOGNIZER: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
		GESTURE_RECOGNIZER_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/gesture_recognizer.task`,
		FACE_DETECTOR: `https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite`,
		FACE_DETECTOR_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/blaze_face_short_range.tflite`,
		FACE_LANDMARKER: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
		FACE_LANDMARKER_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/face_landmarker.task`,
		OBJECT_DETECTOR: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",
		OBJECT_DETECTOR_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/efficientdet_lite0.tflite`,
		POSE_LANDMARK: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
		POSE_LANDMARK_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/pose_landmarker_lite.task`,
		SEGMENTATION: "https://storage.googleapis.com/mediapipe-models/image_segmenter/deeplab_v3/float32/1/deeplab_v3.tflite",
		SEGMENTATION_LOCAL: `${window.location.protocol}//${window.location.hostname}:${window.location.port}/mediapipe/deeplab_v3.tflite`,
	}
}

//--------------------- Common ---------------------//

export const BRAIN_NETWORK = {
	MEDIAPIPE_HANDS_LANDMARK: "Mediapipe Hands Landmark",
	MEDIAPIPE_GESTURE_RECOGNIZER: "Mediapipe Gesture Recognizer",
	MEDIAPIPE_POSE_ESTIMATION: "Mediapipe Pose Estimation",
	MEDIAPIPE_FACE_RECOGNITION: "Mediapipe Face Landmark",
	MEDIAPIPE_FACE_DETECTION: "Mediapipe Face Detection",
	MEDIAPIPE_OBJECT_DETECTION: "Mediapipe Object Detection",
	MEDIAPIPE_SEGMENTATION: "Mediapipe Segmentation",
	MEDIAPIPE_AUDIO_CLASSIFICATION: "Mediapipe Audio Classification",
	GCP_OBJECT_DETECTION: "GCP Object Detection",
}

export const BRAIN_ERROR = {
}

//--------------------- ROBOT to BRAIN Protocol ---------------------//

export const ROBOT_TO_BRAIN = {
	BRAIN_COMMAND: "brain_command",
}

export const BRAIN_COMMAND = {
	REQUEST_IMAGE: "request_image",
}

//--------------------- BRAIN to ROBOT Protocol ---------------------//

export const BRAIN_TO_ROBOT = {
	BLACKBOARD_TOPIC: "blackboard_topic",
}

export const BLACKBOARD_TOPIC = {
	// AI
	NUMBER_OF_HANDS: "number_of_hands",
	HAND_GESTURE: "hand_gesture",
	NUMBER_OF_FACES: "number_of_faces",
	DETECTED_FACES: "detected_faces",
	NUMBER_OF_OBJECTS: "number_of_objects",
	DETECTED_OBJECTS: "detected_objects",
	FACE_LANDMARK: "face_landmark",
	HAND_LANDMARK: "hand_landmark",
	POSE_LANDMARK: "pose_landmark",
	SEGMENTATION: "segmentation",

	// Common
	ARRIVED_IN_NODE_ID: "arrived_in_node_id",
}

export const HAND_GESTURE = {
	NONE: "none",
	FIST: "fist",
	OPEN_PALM: "open_palm",
	THUMB_UP: "thumb_up",
	THUMB_DOWN: "thumb_down",
	VICTORY: "victory",
}

