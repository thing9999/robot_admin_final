export default class SoundPlayerUtil {
    constructor(audioContext) {
        this.audioContext = audioContext
        this.source = {}
    }

    fetchMusic = async ({ filepath, onStop, onRequestPermission, loop }) => {
        return await this.fetchAudio({ isAudio: false, filepath, onStop, onRequestPermission, loop });
    }

    fetchAudio = async ({ isAudio = true, filepath, onStop, onRequestPermission, loop = false }) => {
        try {
            const response = await fetch(filepath);
            const arrayBuffer = await response.arrayBuffer();

            if (response.status === 404) {
                console.error(`No such file ${filepath}`);
                return;
            }

            DEBUG && console.log(filepath, arrayBuffer);

            return this._playAudio({
                isAudio,
                arrayBuffer,
                onStop,
                loop
            });

        } catch (err) {
            console.error(err);
            if (err.name === 'NotAllowedError' || err.name === 'NotSupportedError') {
                onRequestPermission && onRequestPermission();
            }
        }
    }

    _playAudio = ({ isAudio = true, arrayBuffer, onStop, loop = false }) => {
        try {
            this.audioContext?.decodeAudioData(arrayBuffer,
                (buffer) => {
                    const myBuffer = buffer;
                    this.audioContext.resume();

                    const source = this.audioContext.createBufferSource();
                    if (!isAudio) {
                        const gainNode = this.audioContext.createGain();
                        source.connect(gainNode);
                        gainNode.connect(this.audioContext.destination);
                        gainNode.gain.value = 0.5;
                    } else {
                        source.connect(this.audioContext.destination);
                    }
                    source.buffer = myBuffer;

                    if (loop) {
                        source.loop = true;
                    }
                    source.start(0);
                    source.onended = () => onStop();
                    this.source[isAudio ? 'audio' : 'music'] = source;
                }
            );
            return this.audioContext;
        } catch (err) {
            console.error(err);
            console.error(`this.audioContext`, this.audioContext);
        }
    }

    stopMusic = () => {
        try {
            const s = this.source['music'];
            s && s.stop();
        } catch (err) {
            console.error(err);
        }
    }

    stopAudio = () => {
        try {
            const s = this.source['audio'];
            s && s.stop();
        } catch (err) {
            console.error(err);
        }
    }

    downloadBlob = (data, filename) => {
        try {
            const audioData = new Uint8Array(data);
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const source = audioCtx.createBufferSource();
            audioCtx.decodeAudioData(audioData.buffer.slice(0), (buffer) => {
                source.buffer = buffer;
                source.connect(audioCtx.destination);
                source.start(0);
            }, (e) => DEBUG && console.log(`Error with decoding audio data ${e.err}`));
            const blob = new Blob([audioData.buffer], { type: 'audio/mpeg' });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename || 'download';
            const clickHandler = () => {
                setTimeout(() => {
                    URL.revokeObjectURL(url);
                    a.removeEventListener('click', clickHandler);
                }, 150);
            };
            a.addEventListener('click', clickHandler, false);
            a.click();
            return a;
        } catch (err) {
            console.error(err);
        }
    }

    playTTSAudioData = ({ isAudio = true, buffer, onStop, onRequestPermission }) => {
        try {
            const arrayBuffer = this._getArrayBuffer(buffer.data);
            if (arrayBuffer.byteLength < 50) {
                throw new Error("audio data is empty");
            }

            return this._playAudio({
                isAudio,
                arrayBuffer,
                onStop,
            });

        } catch (err) {
            console.error(err);
            if (err.name === 'NotAllowedError' || err.name === 'NotSupportedError') {
                onRequestPermission && onRequestPermission();
            } else {
                onStop && onStop(err);
            }
        }
    }

    _getArrayBuffer = (buf) => {
        try {
            let ab = new ArrayBuffer(buf.length);
            let view = new Uint8Array(ab);
            for (let i = 0; i < buf.length; ++i) {
                view[i] = buf[i];
            }
            return ab;
        } catch (err) {
            console.error(err);
        }
    }
}

const DEBUG = false;