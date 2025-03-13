import RecordRTC from 'recordrtc';

const DEFAULT_START_WORDS = [
    'hello',
    'hey cloi',
    'hey chloe',
    'hey cloe',
    'cloi',
    'chloe',
    'cloe',
]

const PAUSE_RESUME_WORDS = [
    'stop',
    'pause',
    'resume',
    'play',
    'go ahead',
    'keep going',
]

const WebRecognitionStatus = {
    IDLE: "IDLE",
    RECOGNIZING: "RECOGNIZING",
    DETECTED_START_RECORD: "DETECTED_START_RECORD",
    RECORDING: "RECORDING",
}

export default class WebSpeechRecognitionUtil {
    constructor({
        words = DEFAULT_START_WORDS,
        canvas,
        onRecord,
        onRecognitionStatus,
        onStartRecording,
        onPauseResume,
        onDetect,
        enableSTT = true,
        language,
    }) {
        this.words = words;
        this.canvas = canvas;
        this.onRecord = onRecord;
        this.onStartRecording = onStartRecording;
        this.onRecognitionStatus = onRecognitionStatus;

        this.status = WebRecognitionStatus.IDLE;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.error("🔴 No window.SpeechRecognition", window.SpeechRecognition, window.webkitSpeechRecognition);
        } else {
            this.recognition = new SpeechRecognition();
            if (language) {
                this.recognition.lang = language;
            }
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.maxAlternatives = 1;
            this.recognition.onresult = (event) => {
                onRecognitionStatus(`recognition.onresult`);
                const current = event.resultIndex;
                this.transcript = event.results[current][0].transcript.trim();
                // onTranscript && onTranscript(this.transcript);

                const detectedWord = this._matchWord();
                if (!detectedWord) {
                    DEBUG_INFO && console.log(`🔥failed to detect start word ... you input ${this.transcript}`);
                } else {
                    DEBUG_INFO && console.log(`🔥on.detect start word - ${detectedWord}`);
                    switch (detectedWord) {
                        case 'resume':
                        case 'play':
                        case 'go ahead':
                        case 'keep going':
                            onPauseResume('resume');
                            break;
                        case 'pause':
                        case 'stop':
                            onPauseResume('pause');
                            break;
                        default:
                            if (enableSTT) {
                                this.status = WebRecognitionStatus.DETECTED_START_RECORD;
                            } else {
                                onDetect && onDetect(detectedWord);
                            }
                            break;
                    }
                }
            }
            this.recognition.onstart = () => { onRecognitionStatus('🟢"헤이 클로이" '); };
            this.recognition.onend = () => {
                try {
                    onRecognitionStatus(`🔴${this.status === WebRecognitionStatus.DETECTED_START_RECORD ? `💬${this.transcript}` : '...'}`);
                    switch (this.status) {
                        case WebRecognitionStatus.DETECTED_START_RECORD:
                            this.startRecording();
                            this.status = WebRecognitionStatus.RECORDING;
                            this.start();
                            break;
                        case WebRecognitionStatus.RECORDING:
                            this.stopRecording();
                            this.status = WebRecognitionStatus.IDLE;
                            break;
                        case WebRecognitionStatus.RECOGNIZING:
                            this.status = WebRecognitionStatus.IDLE;
                            this.start();
                            break;
                        default:
                            break;
                    }

                } catch (err) {
                    console.error(err);
                }
            }
            // this.recognition.onaudioend = () => { onRecognitionStatus('🔵on.audio.end'); };
            // this.recognition.onaudioend = () => { onRecognitionStatus('🟢on.audio.start'); };
            // this.recognition.onsoundstart = () => { onRecognitionStatus('🟢on.sound.start'); };
            // this.recognition.onsoundend = () => { onRecognitionStatus('🔵on.sound.end'); };
            this.recognition.onspeechstart = () => { onRecognitionStatus('🟢listening...'); };
            this.recognition.onspeechend = () => { onRecognitionStatus('🔵wait a moment...'); };
        }
    }

    _matchWord = () => {
        let r = undefined;
        const s = this.transcript.toLowerCase();
        const wordList = this.words.concat(PAUSE_RESUME_WORDS);
        for (let i = 0; i < wordList.length; i++) {
            const word = wordList[i]
            if (s.includes(word)) {
                r = word;
                return r;
            }
        }
        return r;
    }

    _startDraw = async () => {
        try {
            if (!this.audioContext) {
                this.audioContext = new AudioContext({ sampleRate: 16000 });
            }

            await this.audioContext.resume();

            const source = this.audioContext.createMediaStreamSource(this.audioStream);
            const scriptNode = this.audioContext.createScriptProcessor(16384, 1, 1);

            source.connect(scriptNode);
            scriptNode.connect(this.audioContext.destination);

            this.audioAnalyser = this.audioContext.createAnalyser();
            source.connect(this.audioAnalyser);
            this.audioAnalyser.connect(this.audioContext.destination);
            this.audioAnalyser.fftSize = 256;

            this.bufferLength = this.audioAnalyser.frequencyBinCount;

            this.dataArray = new Uint8Array(this.bufferLength);

            this.barWidth = (this.canvas.width / this.bufferLength) * 2.5;

            this._renderFrame();
        } catch (err) {
            console.error(err);
        }
    }

    _stopDrawing = async () => {
        try {
            if (this.audioContext?.state === "running") {
                await this.audioContext.suspend();
            }
        } catch (err) {
            console.error(err);
        }
    }

    _renderFrame = () => {
        try {
            let ctx = this.canvas?.getContext("2d");
            if (ctx) {
                let x = 0;
                this.audioAnalyser.getByteFrequencyData(this.dataArray);

                // ctx.fillStyle = COLOR_AUDIO_BACKGROUND;
                // ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

                for (let i = 0; i < this.bufferLength; i++) {
                    this.barHeight = this.dataArray[i];

                    let r = this.barHeight + (25 * (i / this.bufferLength));
                    let g = 250 * (i / this.bufferLength);
                    let b = 50;

                    ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
                    ctx.fillRect(x, this.canvas.height - this.barHeight, this.barWidth, this.barHeight);

                    x += this.barWidth + 1;
                }
                this.animationFrame = requestAnimationFrame(this._renderFrame);
            }
        } catch (err) {
            console.error(err?.message);
        }
    }

    _getRecorderParam = (timeSlice = 0) => {
        const param = {
            type: 'audio',
            mimeType: 'audio/webm',
            sampleRate: 44100,
            desiredSampRate: 16000,
            recorderType: RecordRTC.StereoAudioRecorder,
            numberOfAudioChannels: 1,
            disableLogs: true,
        };

        if (timeSlice > 0) {
            param.timeSlice = timeSlice;
            param.ondataavailable = blob => this.onRecord(blob)
        }
        return param;
    }

    startRecording = async () => {
        DEBUG && console.log(`startRecording...`);
        const audioConstraints = {
            audio: {
                echoCancellation: true
            },
            video: false,
        };
        const stream = await navigator.mediaDevices.getUserMedia(audioConstraints);
        this.recorder = RecordRTC(stream, this._getRecorderParam());
        this.recorder.startRecording();

        this.audioStream = stream;

        await this._startDraw();

        this.onStartRecording();
    };

    stopRecording = async () => {
        DEBUG && console.log(`stopRecording...`);

        this.recorder?.stopRecording(() => {
            this.onRecord(this.recorder.getBlob());
        });

        await this._stopDrawing();
    };


    start = () => {
        try {
            if (this.status === WebRecognitionStatus.IDLE) {
                this.status = WebRecognitionStatus.RECOGNIZING;
                this.onRecognitionStatus('🟢recoginizing...');
                this.recognition.start();
            } else if (this.status === WebRecognitionStatus.RECORDING) {
                this.recognition.start();
            }
        } catch (err) {
            console.error(err);
        }
    }

    destroy = () => {
        this.recognition.stop();
        this.status = WebRecognitionStatus.IDLE;

        //-------------------------------------
        this.recorder?.stopRecording(() => { });

        cancelAnimationFrame(this.animationFrame);

        const audio = this.audioStream;
        if (audio) {
            audio.getTracks().forEach(track => {
                try {
                    if (track) {
                        track.stop();
                        audio.removeTrack(track);
                    }
                } catch (err) {
                    console.error(err);
                }
            });
            this.audioStream = undefined;
        }
    }
}

// eslint-disable-next-line no-unused-vars
const COLOR_AUDIO_BACKGROUND = 'rgba(255,255,255,0.4)'; // 'rgba(0,0,0,0.1)'; // 'rgba(255, 181, 176, 0.1)'

const DEBUG = false;
const DEBUG_INFO = false;