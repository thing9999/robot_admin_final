/* eslint-disable no-unused-vars */

// https://github.com/inorbit-ai/ros_amr_interop/blob/humble-devel/vda5050_msgs/msg/Order.msg

const BlockingType = {
    NONE: "NONE",
    SOFT: "SOFT",
    HARD: "HARD",
}

const OrderActionParameter = {
    key: "",
    value: ""
}

const OrderAction = {
    // Unique ID to identify the action and map them to the actionState in the state.
    // Suggestion: Use UUIDs.
    action_id: "",

    // Name of action as described in the first column of "Actions and Parameters".
    // Identifies the function of the action.
    action_type: "",

    // Additional information on the current action, string
    action_description: "",

    // Enum BlockingType
    // “NONE” – allows driving and other actions
    // “SOFT” - allows other actions, but not driving
    // “HARD” - is the only allowd action at that time
    blocking_type: BlockingType.NONE,

    // Array of actionParameter objects for the indicated
    // action e. g. deviceId, loadId, external Triggers.
    // See “Actions and Parameters”.
    // Note on Porting to ROS:
    // Since those parameter vary in type but their
    // serialization is always a json dictionary with "key"
    // and "value" we decided to serialize the value as
    // string. This way the (de-)serialization has to be done by
    // the user depending on the key, but the protocol is met results are given in 5.2 string
    // vda5050_msgs/ActionParameter[]
    action_parameters: [
        // OrderActionParameter
    ]
}

const NodePosition = {
    x: 0,   // [m] X-position on the map in reference to the world coordinate system float64
    y: 0,   // [m] Y-position on the map in reference to the world coordinate system float64
    theta: 0,   // [rad] The angular dimension float64

    // Indicates how exact an AGV has to drive over a node in order for it to count as traversed.
    // If = 0: no deviation is allowed (no deviation means within the normal tolerance of the AGV manufacturer).
    // If > 0: allowed deviationradius in meters. If the AGV passes a node within the deviation-radius, the node is considered to have been traversed.
    // (float32)
    allowed_deviation_x_y: 0,

    // Range: [0 ...Pi]
    // Indicates how big the deviation of theta angle can be.
    // The lowest acceptable angle  is theta - allowedDevaitionTheta and
    // the  highest acceptable angle is theta + allowedDeviationTheta, float32
    allowed_deviation_theta: 999,

    // Unique identification of the map in which the position is referenced.Each map has the same
    // origin of coordinates.When an AGV uses an elevator, e.g.leading from a departure floor to a
    // target floor, it will disappear off the map of the departure floor and spawn in the related
    // lift node on the map of the target floor., string
    map_id: "local",

    // Additional information on the map, string
    map_description: ""
}

const OrderNodeMsg = {
    // Unique node identification (string)
    node_id: "",

    // Id to track the sequence of nodes and edges in an order and to
    // simplify order updates. The variable sequence_id runs across all
    // nodes and edges of the same order and is reset when a new order_id is issued. (uint32)
    sequence_id: 0,

    // Additional information on the node (string)
    node_description: "",

    //  Node position
    node_position: NodePosition,

    // True indicates that the node is part of the base. 
    // False indicates that the node is part of the horizon. (bool)
    released: false,

    actions: [
        // OrderAction
    ]
}

const TRAJECTORY = {
    // Points defining a spline.Theta allows holonomic vehicles to rotate along the trajecotry.

    // Range: [1 … infinity) Defines the number of control points that influence
    // any given point on the curve.Increasing the degree increases continuity.
    // If not defined, the default value is 1. float64
    degree: 1.0,

    // Range: [0.0 … 1.0]Sequence of parameter values that determines where and
    // how the control points affect the NURBS curve.knot_vector has size of number
    // of control points + degree + 1. float64[] 
    knot_vector: [

    ],

    // List of JSON control_point objects defining the control points of the nurbs,
    // which includes the beginning and end point. (vda5050_msgs/ControlPoint[])
    control_points: [
        // ControlPoint
    ]
}

const OrderEdgeMsg = {
    // Unique edge identification string
    edge_id: "",

    // Id to track the sequence of nodes and edges in an order and to simplify order
    // updates. The variable sequence_id runs across all nodes and edges of the same order
    // and is reset when a new order_id is issued.
    sequence_id: 0,

    // Additional information on the edge string
    edge_description: "",

    // True indicates that the edge is part of the base.
    // False indicates that the edge is part of the horizon. (bool)
    released: false,

    // nodeID of startNode (string)
    start_node_id: "",

    // nodeID of endNode (string)
    end_node_id: "",

    // [m/s] Permitted maximum speed on the edge. Speed is defined by the fastest point of the vehicle. (float64)
    max_speed: 0,

    // [m] Permitted maximum height of the vehicle, including the load, on edge (float64)
    max_height: 0,
    // [m] Permitted minimal height of the edge measured at the bottom of the load (float64)
    min_height: 0,

    // [rad] Orientation of the AGV on the edge relative to the global project specific (float64)
    // map coordinate origin (for holonomic vehicles with more than one driving
    // direction).
    // Example: orientation Pi/2 rad will lead to a rotation of 90 degrees.
    // If AGVstarts in different orientation, rotate the vehicle on the edge to the
    // desired orientation if rotationAllowed is set to “true”. If rotationAllowed
    // is “false", rotate before entering the edge. If that is not possible, reject
    // the order.
    // If a trajectory with orientation is defined, follow the trajectories orientation.
    // If a trajectory without orientation and the orientation field here is defined,
    // apply the orientation to the tangent of the trajectory.
    orientation: 0,

    // Sets direction at junctions for line-guided vehicles, to be defined initially
    // (vehicle individual) Example: left, right, straight, 433MHz (string)
    direction: 0,

    // “true”: rotation is allowed on the edge. “false”: rotation is not allowed on the edge.
    // Optional: Default to “false”. If this value is set, rotation is allowed on the edge. (bool)
    rotation_allowed: false,

    // [rad/s] Maximum rotation speed Optional: No limit if not set (float64)
    max_rotation_speed: 0,

    // The trajectory is to be communicated as a NURBS and is defined in chapter6.4
    // Trajectory segments are from the point where the AGV starts to enter the edge
    // until the point where it reports that the next node was traversed. (vda5050_msgs/Trajectory)
    trajectory: TRAJECTORY,

    // [m] Length of the path from startNode to endNode. Optional: This value is used
    // by lineguided AGVs to decrease their speed before reaching a stop position. (float64)
    length: 0,

    actions: [
        // OrderAction
    ]
}

const RosOrderMsg = {
    // header ID of the message. The header_id is defined per topic and incremented by 1 with each sent
    // (but not necessarily received) message. (uint32)
    header_id: 0,

    // Timestamp after ISO8601 in the format YYYY - MM - DDTHH: mm: ss.ssZ(e.g.“2017-04 - 15T11: 40:03.12Z”), string
    timestamp: "2017-04 - 15T11: 40:03.12Z",

    // Version of the protocol[Major].[Minor].[Patch](e.g. 1.3.2), string
    version: "2.0.0",

    // Manufacturer of the AGV, string
    manufacturer: "LG",

    // Serial Number of the AGV, string
    serial_number: "001",

    //------------------CONTENTS------------------//

    // Unique order identification (string)
    order_id: "none",

    // order_update identification. Is unique per order_id.
    // If an order update is rejected, this field is to be passed in the rejection message. (uint32)
    order_update_id: 0,

    // Unique identifier of the zone set that the AGV has to use for navigation or that was used by master controlfor planning
    // Optional: Some master controlsystems do not use zones. Some AGVs do not understand zones. Do not add to message if no zones are used. (string)
    zone_set_id: undefined,

    // Array of nodes to be traversed for fulfilling the order. The nodes come in the sequence of the fulfilling (vda5050_msgs/NodeState[])
    nodes: [
        // OrderNodeMsg
    ],

    //  Array of edges to be traversed for fulfilling the order
    edges: [
        // OrderEdgeMsg
    ],
}


// https://github.com/inorbit-ai/ros_amr_interop/blob/humble-devel/vda5050_msgs/msg/OrderState.msg

const OrderStateMode = {

    AUTOMATIC: "AUTOMATIC",  // Enums for operatingMode                                              
    SEMIAUTOMATIC: "SEMIAUTOMATIC",  // AGV is under full control of the supervisor.AGV drives and executes actions based on orders from the supervisor
    MANUAL: "MANUAL",    //AGV is under control of the supervisor.AGV drives and executes actions based on orders from the supervisor.The driving speeds is controlled by the HMI. (speed can’t exceed the speed of automatic mode) The steering is under automatic control. (non - safe HMI possible)
    // Supervisor is not in control of the AGV.Supervisor doesn’t send driving order or actions to the AGV.HMI can be used the control the steering and velocity and handling device of the AGV.Location of the AGV is send to the supervisor.When AGV enters or leaves this mode, it immediately clears all the orders. (safe HMI required)
    // Supervisor is not in control of the AGV.Supervisor doesn’t send driving order or actions to the AGV.Authorized personal can reconfigure the AGV.
    SERVICE: "SERVICE",
    TEACHIN: "TEACHIN" // Supervisor is not in control of the AGV.Supervisor doesn’t send driving order or actions to the AGV.The AGV is being taught, e.g.mapping is done by a supervisor
}

const NodeStates = {
    // Unique node identification (string)
    node_id: "",
    // sequenceId to discern multiple nodes with same nodeId. (uint32)
    sequence_id: 0,
    // Additional information on the node (string)
    node_description: "",
    //  Node position (see Topic: Order) vda5050_msgs/NodePosition 
    node_position: NodePosition,

    // true indicates that the node is part of the base.
    // false indicates that the node is part of the horizon. bool
    released: false
}

const ControlPoint = {
    // X coordinate described in the world coordinate system. float64
    x: 0,
    y: 0,

    // [rad] Range [-pi...pi] Orientation of the AGV on this position of the curve.
    // The orientation is in world coordinates.
    // When not defined the orientation of the AGV will be tangential to the curve.,float64
    orientation: 0,

    // Range[0..infinity) The weight with which this control point pulls on the curve.
    // When not defined, the default will be 1.0,float64
    weight: 0,
}

const EdgeStates = {
    // Unique edge identification string
    edge_id: "",

    // sequenceId to differentiate between multiple edges with (uint32)
    sequence_id: 0,

    // Additional information on the edge string
    edge_description: "",

    // True indicates that the edge is part of the base.
    // False indicates that the edge is part of the horizon. (bool)
    released: false,

    // The trajectory is to be communicated as a NURBS and is defined in chapter6.4
    // Trajectory segments are from the point where the AGV starts to enter the edge
    // until the point where it reports that the next node was traversed. (vda5050_msgs/Trajectory)
    trajectory: TRAJECTORY
}

const OrderStateLoad = {
    // Unique identification number of the load(e.g.barcode or RFID) string
    load_id: "",

    // Type of load string
    load_type: "",

    // Indicates which load handling/ carrying unit of the AGV is
    // used, e.g.in case the AGV has multiple spots / positions to
    // carry loads.For example: “front”, “back”, “positionC1”, etc. string
    load_position: "",

    // Point of reference for the location of the bounding box.The
    // point of reference is always the center of the bounding box’s
    // bottom surface(at height = 0) and is described in coordinates
    // of the AGV’s coordinate system. vda5050_msgs / BoundingBoxReference
    bounding_box_reference: {
        // Point of reference for the location of the bounding box. The point of reference is always the center of the bounding
        // box’s bottom surface (at height = 0) and is described in coordinates of the AGV’s coordinate system.
        x: 0,     // x-coordinate of the point of reference float64
        y: 0,     // y-coordinate of the point of reference float64
        z: 0,     // z-coordinate of the point of reference float64
        theta: 0, // Orientation of the loads bounding box. Important for tugger trains etc float64
    },

    // Dimensions of the load’s bounding box in meters. vda5050_msgs / LoadDimensions 
    load_dimensions: {
        // Dimensions of the load’s bounding box in meters.
        length: 0, // Absolute length of the load’s bounding box. float64 
        width: 0, // Absolute width of the load’s bounding box. float64 
        height: 0, // Absolute height of the load’s bounding box. Optional: Set value only if known. float64 
    },

    // Absolute weight of the load measured in kg.float64 
    weight: 0
}

const ActionStatus = {
    WAITING: "WAITING",
    INITIALIZING: "INITIALIZING",
    RUNNING: "RUNNING",
    PAUSED: "PAUSED",
    FINISHED: "FINISHED",
    FAILED: "FAILED",
}

const OrderStateCurrentAction = {
    // action_name_ID string
    action_id: "",
    // actionType of the action.
    // Optional: Only for informational or visualization purposes.Order knows the type. string
    action_type: "",
    // Additional information on the current action, string
    action_description: "",
    // Enum ActionStatus waiting: waiting for trigger, string
    // failed: action could not be performed.
    action_status: ActionStatus.WAITING,

    // Description of the result, e.g.the result of a RFID - read.Errors will be transmitted in
    // errors.Examples for results are given in 5.2 string
    result_description: "",
}

const Reference = {
    reference_key: "",       // References the type of reference (e. g. header_id, order_id, action_id, …).string
    reference_value: "",     // References the value the reference key.string
}

const ErrorLevel = {
    WARNING: "WARNING",
    FATAL: "FATAL"
}

const OrderStateError = {
    // Type / name of error string
    error_type: "",

    // Array of references to identify the source of the error(e.g.header_id,
    // order_id, action_id, …).For additional information see best practice
    // chapter 6.3     vda5050_msgs/ ErrorReference[] 
    error_references: [
        // Reference
    ],

    // Error description string
    error_description: "",

    // Enum ErrorLevel warning: AGV is ready to start(e.g.maintenance
    // cycle expiration warning) fatal: AGV is not in running condition, user
    // intervention required(e.g.laser scanner is contaminated) string
    error_level: ErrorLevel.WARNING,
}


const InfoLevel = {
    DEBUG: "DEBUG",
    INFO: "INFO"
}

const OrderStateInfo = {
    // Type / name of information string 
    info_type: "",
    // array of references vda5050_msgs/InfoReference[] 
    info_references: [
        // Reference
    ],
    // Info description
    info_description: "",
    // Enum InfoLevel DEBUG: used for debugging, INFO: used for visualization
    info_level: InfoLevel.DEBUG
}

const AckType = {
    AUTO_ACK: "AUTOACK",
    MANUAL: "MANUAL",
    REMOTE: "REMOTE",
    NONE: "NONE",
}

const OrderState = {
    // header ID of the message. The header_id is defined per topic and incremented by 1 with each sent
    // (but not necessarily received) message. (uint32)
    header_id: 0,

    // Timestamp after ISO8601 in the format YYYY - MM - DDTHH: mm: ss.ssZ(e.g.“2017-04 - 15T11: 40:03.12Z”), string
    timestamp: "2017-04 - 15T11: 40:03.12Z",

    // Version of the protocol[Major].[Minor].[Patch](e.g. 1.3.2), string
    version: "2.0.0",

    // Manufacturer of the AGV, string
    manufacturer: "LG",

    // Serial Number of the AGV, string
    serial_number: "001",

    //------------------CONTENTS------------------//

    // Unique order identification “none” if vehicle is idle and has no order, (string)
    order_id: "none",

    // order_update identification. Is unique per order_id.
    // If an order update is rejected, this field is to be passed in the rejection message. (uint32)
    order_update_id: 0,

    // Unique ID of the zone set that the AGV currently uses for path planning.
    // Must be the same as the one used in the order, otherwise the AGV has to reject the order.
    // Optional: If the AGV does not use zones, this field can be omitted. (string)
    zone_set_id: undefined,

    // nodeId of last reached node or, 
    // if AGV is currently on a node, current node(e.g. node7).
    // Empty string("") if no lastNodeId is available. (string)
    last_node_id: "",

    // sequence_id of the last reached node or, 
    // if the AGV is currently on a node, sequence_id of current node.
    // “0” if no last_node_sequence_id is available. (uint32)
    last_node_sequence_id: 0,

    // Array of node_state_objects(empty list if idle) (vda5050_msgs/NodeState[])
    node_states: [
        // NodeStates
    ],

    // Array of edge_state_objects(empty list if idle) (vda5050_msgs/EdgeState[])
    edge_states: [
        // EdgeStates
    ],

    // Current position of the AGV. Defines the position on a map in world coordinates. Each floor has its own map.
    // Optional: Can only be omitted for AGVs without the capability to localize themselves e.g.line guided AGVs. (vda5050_msgs/AGVPosition)
    agv_position: {
        // False: position is not initialized / True: position is initialized (bool)
        position_initialized: true,

        // Describes the quality of the localization and therefore 
        // can be used e.g. by SLAMAGVs to describe how accurate the current position information is.
        // 0.0: position unknown / 1.0: position known Range: [0.0 … 1.0] (float64)
        localization_score: 1.0,

        // Value for the deviation range of the position in meters. (float64)
        deviation_range: 0.2,

        // [meter] X-position on the map in reference to the map coordinate system. 
        // Precision is up to the specific implementation (float64)
        x: 0,
        y: 0,
        theta: 0,   // [rad] Range: [-Pi … Pi] Orientation of the AGV (float64)

        // Unique identification of the map in which the position is referenced.
        // Each map has the same origin of coordinates. When an AGV uses an elevator, 
        //   e.g.leading from a departure floor to a target floor, 
        // it will disappear off the map of the departure floor 
        // and spawn in the related lift node on the map of the target floor. (string)
        map_id: "",

        // Additional information on the map. (string)
        map_description: ""
    },

    // AGV's velocity in vehicle coordinates (vda5050_msgs/Velocity)
    velocity: {
        vx: 0,    // [m / s] forward velocity (float64)
        vy: 0,    // [m / s] sideways velocity (float64)
        omega: 0, // [rad / s] rotational velocity (float64)
    },

    // Loads that are currently handled by the AGV.
    // Optional: If AGV cannot determine load state, leave the array out of the state.
    // If the  AGV  can determine the  load  state, 
    // but  the  array  is  empty, the  AGV  is considered unloaded. (vda5050_msgs/Load[])
    loads: [
        // OrderStateLoad
    ],

    // True: indicates that the AGV is driving and / or rotating.
    //       Other movements of the AGV(e.g.lift movements) are not included here.
    // False: indicates that the AGV is neither driving nor rotating (bool)
    driving: false,

    // True: AGV is currently in a paused state, 
    //       either because of the push of a physical button on the AGV or because of an instantAction.
    //       The AGV can resume the order.
    // False: The AGV is currently not in a paused state, bool
    paused: false,

    // True: AGV is almost at the end of the base and will reduce speed if no new base is transmitted.Trigger for MC to send ne base
    // False: no base update required, bool
    new_base_request: false,

    // Used by line guided vehicles to indicate the distance it has been driving past the last_node_id.Distance is in meters, float64
    distance_since_last_node: 0.00,

    // Contains a list of the current actions and the actions which are yet to be finished.
    // This may include actions from previous nodes that are still in progress.
    // When an action is completed, an updated state message is published with action_status
    // set to finished and if applicable with the corresponding result_description.
    // Completed actions are omitted from the array,(vda5050_msgs/CurrentAction[])
    action_states: [
        // OrderStateCurrentAction
    ],

    // Contains all batteryrelated information. vda5050_msgs / BatteryState 
    battery_state: {
        // [%] State of Charge: if AGV only provides values for good or bad battery levels, these will
        // be indicated as 20% (bad) and 80% (good). float64
        battery_charge: 0,
        battery_voltage: 0,     // [V] Battery Voltage float64
        battery_health: 0,      // [%] State of Health int8
        charging: 0,            // True: charging in progress False: AGV is currently not charging bool
        reach: 0,               // Estimated reach with current SoC uint32
    },

    // Enum OrderStateMode
    // For additional information see chapter 6.2, string
    operating_mode: OrderStateMode.AUTOMATIC,

    // Array of errorobjects.Empty array if there are no errors. vda5050_msgs / Error[] 
    errors: [
        // OrderStateError
    ],

    // Array of info - objects.An empty array indicates that the AGV has no information.
    // This should only be used for visualization or debugging – it must not be used for logic in master control, vda5050_msgs / Info[]
    informations: [
        // OrderStateInfo
    ],

    // Contains all safetyrelated information. vda5050_msgs / SafetyState 
    safety_state: {
        // Enum AckType Acknowledge-Type of eStop:
        // autoAck: autoacknowledgeable e - stop is activated e.g.by bumper or protective field
        // manual: e - stop has to be acknowledged manually at the vehicle
        // remote: facility estop has to be acknowledged remotely
        // none: no e - stop activated string
        e_stop: AckType.AUTO_ACK,
        //  Protective field violation.True: field is violated False: field is not violated bool
        field_violation: false,
    },
}

export {
    RosOrderMsg,
    OrderNodeMsg,
    OrderEdgeMsg,

    NodePosition,
    ControlPoint,

    OrderState,
    NodeStates,
    EdgeStates,
    OrderStateMode,
    AckType,

    OrderAction,
    OrderStateError,
    ErrorLevel,
}