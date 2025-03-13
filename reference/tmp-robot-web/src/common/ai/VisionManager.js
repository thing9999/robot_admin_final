import { WebSocketServer } from 'ws';
import express from 'express';
import http from 'http';
import https from 'https';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { ImageAnnotatorClient } from '@google-cloud/vision';
import { ACTION, TYPE_TO_APP } from '../config-global.js';

export default class VisionManager {
    constructor(tlsOption, portHttp, portHttps) {
        this.portHttp = portHttp;
        this.portHttps = portHttps;

        this.sockets = {};

        const app = express();
        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));
        app.use(cors());

        const httpServer = http.createServer(app);
        const websocketServer = new WebSocketServer({ server: httpServer });
        websocketServer.on('connection', this.websocketHandler);
        httpServer.listen(this.portHttp, () => console.log('\t✅ Vision HTTP  Server: ' + this.portHttp));

        if (tlsOption) {
            const httpsServer = https.createServer(tlsOption, app);
            const websocketServerSecure = new WebSocketServer({ server: httpsServer });
            websocketServerSecure.on('connection', this.websocketHandler);
            httpsServer.listen(this.portHttps, () => console.log('\t✅ Vision HTTPS Server: ' + this.portHttps));
        }
    }

    websocketHandler = (websocket) => {
        const uuid = uuidv4();
        this.sockets[uuid] = websocket;
        websocket.uuid = uuid;
        console.log(`[VisionManager] added connection ${this.sockets[uuid].uuid}`);

        websocket.on('message', (jsonStr) => {
            console.log(`[VisionManager] warning - leak ECONNRESET`);
            const parsed = JSON.parse(jsonStr);
            switch (parsed.topic) {
                case ACTION.BRAIN_GCP_VISION:
                    if (parsed.data) {
                        this.processImage(parsed.data, websocket);
                    }
                    break;
                default:
                    console.error(`[VisionManager][error] Unknown message`, jsonStr);
                    break;
            }
        });
        websocket.on('error', e => console.error(`[VisionManager][error]\n`, e));
        websocket.on('close', () => {
            const key = websocket.uuid;
            delete this.sockets[key];
            console.log(`[VisionManager] closed connectionId ${key}`);
        });
    }

    processImage = async (imageUrl, websocket) => {
        const imageAnnotatorClient = new ImageAnnotatorClient();

        const base64Image = imageUrl.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');

        const request = {
            image: { content: base64Image },
            features: [{ type: 'OBJECT_LOCALIZATION' }],
        };

        try {
            const [result] = await imageAnnotatorClient.annotateImage(request);

            const objects = result.localizedObjectAnnotations;
            console.log(`[VisionManager] Detected Objects (len=${objects.length})\n`);
            objects.forEach((object, i) => {
                console.log(`\t\tObject ${i + 1}:`);
                console.log(`\t\tName: ${object.name}`);
                console.log(`\t\tConfidence: ${object.score}`);
                console.log(`\t\tBounding Polygon: ${JSON.stringify(object.boundingPoly)}`);
            });

            websocket.send(JSON.stringify({ type: TYPE_TO_APP.RESPONSE, topic: ACTION.BRAIN_GCP_VISION, data: objects }));
        } catch (error) {
            console.error('Error detecting objects:', error);
        }
    }
}