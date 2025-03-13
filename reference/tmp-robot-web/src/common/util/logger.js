function printJsonWithPrefix(data, prefix = '\t') {
    const prettyJson = JSON.stringify(data, null, 2);
    return prettyJson.split('\n').map(line => `${prefix}${line}`).join('\n');
}

function printFatalError(error, offset = 4) {
    const errorMessage = error.toString();
    const length = errorMessage.length;
    const border = '❌'.repeat(length / 2 + offset);

    console.log(`${border}`);
    console.log(`❌ ${errorMessage} ❌`);
    console.log(`${border}`);
}

function printImportantInfo(error, offset = 4) {
    const errorMessage = error.toString();
    const length = errorMessage.length;
    const border = '🟢'.repeat(length / 2 + offset);

    console.log(`${border}`);
    console.log(`🟢 ${errorMessage} 🟢`);
    console.log(`${border}`);
}

function printInfo(m) {
    console.log(`🟢🟢🟢🟢🟢 ${m}`);
}

function printError(m) {
    console.log(`🔴🔴🔴🔴🔴 ${m}`);
}

function printPoseList(array, prefix = '\t') {
    try {
        const r = []
        array.forEach(pose => {
            r.push(`p x:${pose.position?.x.toFixed(2)} y:${pose.position?.y.toFixed(2)} o z:${pose.orientation?.z.toFixed(2)} w:${pose.orientation?.w.toFixed(2)}) `);
        })
        return printJsonWithPrefix(r, prefix);
    } catch (err) {
        console.log(`[ERROR] printPoseList()`, array)
        console.error(err);
    }
}

function printVDANodePoseList(prefix, nodes) {
    try {
        const r = []
        nodes.forEach(nodeMsg => {
            r.push(`[N${nodeMsg.node_id}] (${nodeMsg.node_position.x},${nodeMsg.node_position.y}) θ:${nodeMsg.node_position.theta}`);
        })
        return printJsonWithPrefix(r, prefix);
    } catch (err) {
        console.error(err);
    }
}

function getCurrentDateTimePostfix(date) {
    const d = date ? date.toISOString() : new Date().toISOString();
    const r = d.replace(/[-:.T]/g, '').slice(0, 15);
    return `_${r}`;
}

export {
    printJsonWithPrefix,
    printFatalError,
    printImportantInfo,
    printInfo,
    printError,
    printPoseList,
    printVDANodePoseList,
    getCurrentDateTimePostfix
};