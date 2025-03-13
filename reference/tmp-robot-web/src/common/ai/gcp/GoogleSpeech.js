import fs from 'fs';
import speech from '@google-cloud/speech';
import textToSpeech from '@google-cloud/text-to-speech';
// component
import { isInternetAvailable } from '../../util/netUtil.js';


//-------------- Google Cloud Speech & Dialogflow --------------//
const projectId = 'brohms-metaverse'
const encoding = 'LINEAR16';  //cf. 'AUDIO_ENCODING_LINEAR_16'
const sampleRateHertz = 16000;
const languageCode = 'ko-KR'; //'en-US'
const ssmlGender = 'FEMALE';
const interimResults = false;
// const singleUtterance = true;
// const OUTPUT_AUDIO_ENCODING = 'OUTPUT_AUDIO_ENCODING_LINEAR_16';

class GoogleSpeech {
    constructor(settings) {
        this.settings = settings;

        try {
            this.sttClient = new speech.SpeechClient();
            this.ttsClient = new textToSpeech.TextToSpeechClient();

            this.check();
        } catch (err) {
            console.error(`[SpeechManager][error]`, err);
            this.enabled = false;
            this.error = `failed to use GCP Speech API ${err.message ? err.message : ''}`;
            console.error(`[SpeechManager] [error] ${this.error}`);
        }
    }

    processStt = async (blob) => {
        if (!this.enabled) {
            return;
        }

        try {
            const config = {
                encoding: encoding,
                sampleRateHertz: sampleRateHertz,
                languageCode: languageCode,
            };
            const audio = {
                content: blob,
            };
            const request = {
                audio: audio,
                config: config,
                interimResults: interimResults,
            };

            const [response] = await this.sttClient.recognize(request);
            const transcription = response.results
                .map(result => result.alternatives[0].transcript)
                .join('\n');
            console.log(`Transcription: "${transcription}"`);

            return { type: "stt", data: transcription };

        } catch (err) {
            this.error = `failed to STT ${err.message ? err.message : ''}`;
            console.error(`[SpeechManager] [error] ${this.error}`);
        }
    }

    processTts = async (text, filename = 'temp.wav', player = undefined) => {
        if (!this.enabled && filename !== 'tts_opening.wav') {
            console.error(`[SpeechManager] 🚨proceeTts() failed - not enabled.`);
            return;
        }

        try {
            filename !== 'tts_opening.wav' && DEBUG && console.log(`[SpeechManager] TTS requested ${text}`);

            const request = {
                voice: {
                    languageCode: languageCode,
                    ssmlGender: ssmlGender
                },
                audioConfig: {
                    audioEncoding: encoding
                },
                input: {
                    text: text
                },
                timeout: 10000, // not working, it is always 300 seconds
            };

            const [response] = await this.ttsClient.synthesizeSpeech(request);

            const outputFile = `${this.settings.baseDirMedia || "./media"}/${filename}`;
            DEBUG && console.log(`[SpeechManager] TTS saved to ${outputFile}`);
            fs.writeFileSync(outputFile, response.audioContent, 'binary');

            if (player) {
                player.play(filename);
            }

            return { type: "tts", data: response.audioContent };

        } catch (err) {
            this.error = `[f] TTS ${err.message ? err.message : ''}`;
            console.error(`[SpeechManager] Google TTS off`);
        }
    }

    check = async (url) => {
        this.enabled = await isInternetAvailable(url);
    }

    heartbeat = () => {
        this.check('http://www.google.com');

        if (!this.enabled) {
            this.error = 'No Internet available';
        }

        const r = {
            enabled: this.enabled,
            error: this.error,
            url: this.url,
            subscribeTopics: this.subscribeTopics
        };
        return r;
    }

    destroy = () => {
        try {
            this.sttClient.close();
            this.ttsClient.close();
        } catch (err) {
            console.error(err);
        }
    }
}

export default GoogleSpeech;

const DEBUG = false;