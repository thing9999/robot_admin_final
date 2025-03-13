import FlowControl from './FlowControl.js';
import FlowControlTester from './FlowControlTester.js';

const FlowControlWrapper = ({ OnMessageRobotNativeClass }) => {
    return (<>
        <FlowControl OnMessageRobotNativeClass={OnMessageRobotNativeClass} />
        <FlowControlTester />
    </>);
}

export default FlowControlWrapper;