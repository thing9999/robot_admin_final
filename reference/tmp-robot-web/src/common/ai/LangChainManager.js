/* copied from signaling_server */

import cors from 'cors';
import express from 'express';
import http from 'http';
import https from 'https';
import { v4 } from 'uuid';
import { WebSocketServer } from 'ws';
// component
import { TYPE_TO_APP, ACTION } from '../config-global.js';
import GPT4 from './llm/GPT4.js';
import LangChain from './llm/LangChain.js';

const getUuid = v4;

class LangChainManager {
    constructor(tlsOption, portHttp, portHttps, languageCode) {
        this.portHttp = portHttp;
        this.portHttps = portHttps;

        this.sockets = {};
        this.settings = {};
        this.settings['robot'] = this._createDefaultSettings('robot', languageCode);

        const app = express();
        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));
        app.use(cors());

        this.servers = [];

        const httpServer = http.createServer(app);
        const websocketServer = new WebSocketServer({ server: httpServer });
        websocketServer.on('connection', this.websocketHandler);
        httpServer.listen(this.portHttp, () => console.log('\t✅ LangChain HTTP  Server: ' + this.portHttp));

        if (tlsOption) {
            const httpsServer = https.createServer(tlsOption, app);
            const websocketServerSecure = new WebSocketServer({ server: httpsServer });
            websocketServerSecure.on('connection', this.websocketHandler);
            httpsServer.listen(this.portHttps, () => console.log('\t✅ LangChain HTTPS Server: ' + this.portHttps));

            this.servers.push(httpsServer);
            this.servers.push(websocketServerSecure);
        }

        this.servers.push(httpServer);
        this.servers.push(websocketServer);
    }

    _createDefaultSettings = (user, languageCode = 'en-US') => {
        this.name = user;
        return {
            languageCode,
            gpt: new GPT4(user),
            langChain: new LangChain(user),
        }
    }

    websocketHandler = (websocket) => {
        const uuid = getUuid();
        this.sockets[uuid] = websocket;
        websocket.uuid = uuid;
        DEBUG && console.log(`⛓️ LangChain new connection`);

        websocket.on('message', (jsonStr) => {
            try {
                console.log(`[LangChainManager] warning - leak ECONNRESET`);
                const parsed = JSON.parse(jsonStr);
                switch (parsed.topic) {
                    case ACTION.CLOUD_SET_SPEECH:
                        const user = parsed.data.user;
                        DEBUG_INFO && console.log(`⛓️ SET_SPEECH for ${parsed.data.user}`, DEBUG_INFO ? parsed.data : '');
                        if (!this.settings[user]) {
                            this.settings[user] = this._createDefaultSettings(user);
                            DEBUG && console.log(`⛓️ SET_SPEECH [${parsed.data.user}] new preference created`);
                        }
                        if (parsed.data.getSetting) {
                            const s = this.settings[user];
                            DEBUG_INFO && console.log(`⛓️ SET_SPEECH [${parsed.data.user}] getSetting()`, DEBUG_INFO ? printJsonWithPrefix(s) : '');
                            websocket.send(JSON.stringify({
                                type: TYPE_TO_APP.RESPONSE,
                                topic: ACTION.CLOUD_SET_SPEECH,
                                data: {
                                    languageCode: s.languageCode,
                                    llmHistory: s.gpt.getEnableHistory() ? "enabled" : "disabled"
                                }
                            }));
                        }
                        if (parsed.data.speechApiLanguage) {
                            this.settings[user].languageCode = parsed.data.speechApiLanguage;
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].languageCode: ${this.settings[user].languageCode}`);
                        }
                        if (parsed.data.llmPrompt) {
                            this.settings[user].gpt.updatePrompt(parsed.data.llmPrompt);
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].gpt.llmPrompt updated`);
                        }
                        if (parsed.data.langChainPrompt) {
                            this.settings[user].langChain.updatePrompt(parsed.data.langChainPrompt);
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].langChainPrompt updated`);
                        }
                        if (parsed.data.llmHistory) {
                            this.settings[user].gpt.setEnableHistory(parsed.data.llmHistory === 'enabled');
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].gpt.enableHistory: ${this.settings[user].gpt.enableHistory}`);
                        }
                        if (parsed.data.clearHistory === true) {
                            this.settings[user].gpt.clearHistory();
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].gpt.clearHistory()`);
                        }
                        if (parsed.data.detectedObjectArray) {
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].detected objects:\n⛓️\t`, parsed.data.detectedObjectArray);
                            this.settings[user].gpt.updatePromptContents(parsed.data.detectedObjectArray);
                            console.log(`⛓️ SET_SPEECH [${parsed.data.user}].gpt.detectedObjectArray updated`);
                        }
                        break;
                    case ACTION.CLOUD_LANGCHAIN:
                        if (parsed.data.base64data) {
                            DEBUG && console.error(`⛓️❌ STT is separated [${parsed.data.user}]`);
                        } else {
                            DEBUG && console.log(`⛓️ CLOUD_LANGCHAIN [${parsed.data.user}] by_text`);
                            DEBUG && console.log('⛓️ data:', printJsonWithPrefix({ ...parsed.data, imageUrl: `${parsed.data.imageUrl.substring(0, 30)}...` }));
                            this._langChainByText(parsed.data, websocket, { stt: Date.now() });
                        }
                        break;
                    default:
                        console.log(`⛓️ LANGCHAIN ignored unknown action ${parsed.topic}`);
                        break;
                }
            } catch (err) {
                console.error(err);
            }
        });
        websocket.on('error', e => console.error(e));
        websocket.on('close', () => {
            const key = websocket.uuid;
            delete this.sockets[key];
            DEBUG && console.log(`⛓️ speech manager: closed connectionId ${key}`);
        });
    }

    _langChainByText = async (data, websocket, timestamp) => {
        try {
            const r = await this.settings[data.user].langChain.process(data);
            timestamp.gpt = Date.now();
            if (r.isFailed) {
                websocket.send(JSON.stringify({
                    type: TYPE_TO_APP.RESPONSE,
                    topic: ACTION.CLOUD_LANGCHAIN,
                    data: {
                        timestamp: timestamp,
                        error: r.llmOutput ||
                            r.error?.code === '429' ?
                            (this.settings[data.user].languageCode === 'en-US' ? 'GPT-4 error. Please try again.' : 'GPT4 restriction - 10초 후 다시 시도해주세요')
                            : `${r.error?.message}`
                    }
                }));
            } else {
                websocket.send(JSON.stringify({
                    type: TYPE_TO_APP.RESPONSE,
                    topic: ACTION.CLOUD_LANGCHAIN,
                    data: {
                        timestamp: timestamp,
                        ...r
                    }
                    // audioFile: includeAudioBuffer && responses[0].outputAudio
                }));
            }
        } catch (err) {
            console.error(err);
            websocket.send(JSON.stringify({
                type: TYPE_TO_APP.RESPONSE,
                topic: ACTION.CLOUD_LANGCHAIN,
                data: {
                    timestamp: timestamp,
                    error: `${err?.message}`,
                }
            }));
        }
    }

    destroy = () => {
        try {
            this.servers.forEach(server => {
                try {
                    server.close()
                } catch (err) {
                    console.error(err);
                }
            });
            console.log(`[LangChainManager] destroyed`);
        } catch (err) {
            console.error(err);
        }
    }
}

const DEBUG = true;
const DEBUG_INFO = false;

export default LangChainManager;