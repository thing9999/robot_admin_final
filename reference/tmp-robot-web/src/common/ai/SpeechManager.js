import speech from '@google-cloud/speech';
import textToSpeech from '@google-cloud/text-to-speech';
import cors from 'cors';
import express from 'express';
import http from 'http';
import https from 'https';
import { v4 as uuidv4 } from 'uuid';
import { WebSocketServer } from 'ws';
import { ACTION, TYPE_TO_APP } from '../config-global.js';

const getUuid = uuidv4;

const USE_ARRAYBUFFER_TO_WEBSOCKET = false;

const encoding = 'LINEAR16';
const sampleRateHertz = 16000;
const interimResults = false;
// const singleUtterance = true;
// const OUTPUT_AUDIO_ENCODING = 'OUTPUT_AUDIO_ENCODING_LINEAR_16';

const sttClient = new speech.SpeechClient();
const ttsClient = new textToSpeech.TextToSpeechClient();

class SpeechManager {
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
        httpServer.listen(this.portHttp, () => console.log('\t✅ Speech HTTP  Server: ' + this.portHttp));

        if (tlsOption) {
            const httpsServer = https.createServer(tlsOption, app);
            const websocketServerSecure = new WebSocketServer({ server: httpsServer });
            websocketServerSecure.on('connection', this.websocketHandler);
            httpsServer.listen(this.portHttps, () => console.log('\t✅ Speech HTTPS Server: ' + this.portHttps));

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
        }
    }

    websocketHandler = (websocket) => {
        const uuid = getUuid();
        this.sockets[uuid] = websocket;
        websocket.uuid = uuid;
        DEBUG && console.log(`🗣speech server new connection`);

        if (USE_ARRAYBUFFER_TO_WEBSOCKET) {
            websocket.on('message', (blob) => {
                // deprecated as it cannot set Language Code
                this._sttByArrayBuffer(blob, websocket);
            });
        } else {
            websocket.on('message', (jsonStr) => {
                try {
                    console.log(`[SpeechManager] warning - leak ECONNRESET`);
                    const parsed = JSON.parse(jsonStr);
                    switch (parsed.topic) {
                        case ACTION.CLOUD_SET_SPEECH:
                            const user = parsed.data.user;
                            console.log(`🗣SET_SPEECH for ${parsed.data.user}`, DEBUG_INFO ? parsed.data : '');
                            if (!this.settings[user]) {
                                this.settings[user] = this._createDefaultSettings(user);
                                console.log(`🗣\t new preference created`);
                            }
                            if (parsed.data.speechApiLanguage) {
                                this.settings[user].languageCode = parsed.data.speechApiLanguage;
                                console.log(`🗣\tSettings[${user}].languageCode: ${this.settings[user].languageCode}`);
                            }
                            break;
                        case ACTION.CLOUD_SPEECH_TTS:
                            console.log(`🗣SPEECH_TTS [${parsed.data.user}]`);
                            this._tts(parsed.data, websocket);
                            break;
                        case ACTION.CLOUD_SPEECH_STT:
                            console.log(`🗣SPEECH_STT [${parsed.data.user}]`);
                            this._stt(parsed.data, websocket);
                            break;
                        default:
                            console.log(`🗣SPEECH ignored unknown action ${parsed.topic}`);
                            break;
                    }
                } catch (err) {
                    console.error(err);
                }
            });
        }
        websocket.on('error', e => console.error(e));
        websocket.on('close', () => {
            const key = websocket.uuid;
            delete this.sockets[key];
            DEBUG && console.log(`🗣speech manager: closed connectionId ${key}`);
        });
    }


    _tts = async (data, websocket) => {
        DEBUG && console.log(`🗣TTS requested`, data);

        try {
            const request = {
                voice: {
                    languageCode: this.settings[data.user]?.languageCode || 'ko_KR',
                    // ssmlGender: 'NEUTRAL'
                    ssmlGender: 'FEMALE'
                },
                audioConfig: {
                    audioEncoding: encoding
                },
                input: {
                    text: data.text
                }
            };

            const [response] = await ttsClient.synthesizeSpeech(request);
            // DEBUG && console.log(`🗣response: \n\t`, response);
            websocket.send(JSON.stringify({
                type: TYPE_TO_APP.RESPONSE,
                topic: ACTION.CLOUD_SPEECH_TTS,
                data: response.audioContent
            }));
        } catch (err) {
            DEBUG && console.error(`🗣speech manager error: ${err?.message}`);
        }
    }

    _stt = async (data, websocket) => {
        try {
            DEBUG && console.log(`🗣 _stt() user=${data.user}`);
            // const audioBytes = base64data.replace('data:audio/webm;codecs=opus;base64,', '').replace('data:audio/wav;base64,', '');
            const audioBytes = data.base64data;

            const config = {
                encoding: encoding,
                sampleRateHertz: sampleRateHertz,
                languageCode: this.settings[data.user]?.languageCode || 'en-US'
            };

            const audio = {
                content: audioBytes,
            };

            const request = {
                audio: audio,
                config: config,
                interimResults: interimResults,
            };

            const [response] = await sttClient.recognize(request);
            DEBUG && console.log(`🗣response: \n\t`, response);

            const transcription = response.results
                .map(result => result.alternatives[0].transcript)
                .join('\n');

            DEBUG && console.log(`🗣transcription: <${transcription}>`);
            DEBUG && console.log(`🗣sending STT result...`);

            websocket.send(JSON.stringify({
                type: TYPE_TO_APP.RESPONSE,
                topic: ACTION.CLOUD_SPEECH_STT,
                data: {
                    transcription: transcription,
                    error: transcription?.length < 1 ? "STT error. Please try again." : undefined
                }
            }));
            return transcription;
        } catch (err) {
            console.error(err);
        }
    }

    _sttByArrayBuffer = async (blob, websocket) => {
        DEBUG && console.log(`🗣[deprecated][_sttByArrayBuffer] blob: \n\t`, blob);

        const config = {
            encoding: encoding,
            sampleRateHertz: sampleRateHertz,
            languageCode: this.languageCode,
        };

        const audio = {
            content: blob,
        };

        const request = {
            audio: audio,
            config: config,
            interimResults: interimResults,
        };

        const [response] = await sttClient.recognize(request);
        DEBUG && console.log(`🗣response: \n\t`, response);

        const transcription = response.results
            .map(result => result.alternatives[0].transcript)
            .join('\n');

        DEBUG && console.log(`🗣transcription: ${transcription}`);

        websocket.send(JSON.stringify({
            type: TYPE_TO_APP.RESPONSE,
            topic: ACTION.CLOUD_SPEECH_STT,
            data: transcription,
            // audioFile: includeAudioBuffer && responses[0].outputAudio
        }));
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
            console.log(`[SpeechManager] destroyed`);
        } catch (err) {
            console.error(err);
        }
    }
}

const DEBUG = true;
const DEBUG_INFO = false;

export default SpeechManager;