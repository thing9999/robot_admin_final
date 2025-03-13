import axios from '../../../util/axios.js';

const GPT4V_KEY = "99c97e2423b9431c8813758aedf3c778"
const DEFAULT_MODEL = 'vision'; //'sota'
const headers = {
    "Content-Type": "application/json",
    "api-key": GPT4V_KEY,
}
// const GPT4V_ENDPOINT = `https://eart-gpt4.openai.azure.com/openai/deployments/${MODEL}/chat/completions?api-version=2023-07-01-preview`

const DEFAULT_PROMPT = `You are an AI assistant on robot. Your name is Hel-Ro.`

class GPT4 {
    constructor(name, model = DEFAULT_MODEL, enableHistory = true) {
        this.name = name;
        this.endpoint = `https://eart-gpt4.openai.azure.com/openai/deployments/${model}/chat/completions?api-version=2023-07-01-preview`
        this.enableHistory = enableHistory;
        this.updatePrompt();
    }

    setEnableHistory = (enable) => {
        this.enableHistory = enable;
    }

    getEnableHistory = () => {
        return this.enableHistory;
    }

    clearHistory = () => {
        this._initPayload();
    }

    updatePrompt = (prompt = DEFAULT_PROMPT) => {
        this.prompt = prompt;
        this.promptOriginal = prompt;
        this.promptUpdated = false;
        // this.updatePromptContents();
    }

    // updatePromptContents = (detectedObjectArray = []) => {
    //     try {
    //         const objects = [];
    //         const instructions = [];
    //         detectedObjectArray.forEach((item) => {
    //             objects.push(item.name);
    //             instructions.push(`place ${item.name} into top drawer`);
    //         });

    //         this.prompt = this.promptOriginal
    //             .replace('{DETECTED_OBJECTS}', JSON.stringify(objects))
    //             .replace('{POTENTIAL_INSTRUCTIONS}', JSON.stringify([...instructions, 'put it all away']));
    //         this.promptUpdated = true;

    //         DEBUG && console.log(`🧠GTP4[${this.name}] Prompt updated`);// \n🗣\t`, this.prompt);

    //     } catch (err) {
    //         console.error(err);
    //     }
    // }

    _createMessage = (text, imageUrls) => {
        try {
            DEBUG && console.log(`🧠GPT4[${this.name}]:_createMessage: ${text}`);
            // console.log(`🧠this.payload:\n`, this.payload);

            const userMessage = {
                role: 'user',
                content: [
                    {
                        type: 'text',
                        text: `${text}`
                    }
                ]
            }

            imageUrls && imageUrls.forEach(imageUrl => {
                userMessage.content.push({
                    type: 'image_url',
                    imageUrl: {
                        url: `data:image/jpeg;base64, ${imageUrl}`
                    }
                })
            });

            if (!this.enableHistory || !this.payload) {
                this._initPayload(imageUrls);
            } else {
                if (this.promptUpdated) {
                    this.payload.messages.filter(m => m.role === 'system')[0].content.text = this.prompt;
                }
            }

            this.payload.messages.push(userMessage);
        } catch (err) {
            console.error(err);
        }
    }

    _initPayload = (imageUrls) => {
        this.payload = {
            enhancements: {
                ocr: {
                    enabled: imageUrls !== undefined
                },
                grounding: {
                    enabled: imageUrls !== undefined
                }
            },
            messages: [
                {
                    role: 'system',
                    content: [
                        {
                            type: 'text',
                            text: this.prompt
                        }
                    ]
                },

            ],
            temperature: 0.7,
            top_p: 0.95,
            max_tokens: 1000,
        }
    }

    process = async (text, imageUrls) => {
        try {
            this._createMessage(text, imageUrls);
            console.log(`🧠GPT4[${this.name}] payload`, JSON.stringify(this.payload, null, 2));

            const response = await axios.post(this.endpoint, this.payload, { headers: headers });
            const rMessage = response.data.choices[0].message;
            DEBUG && console.log(`🧠GPT4[${this.name}] response:\n\t`, rMessage);
            const r = rMessage.content.replace('```json', '').replace('```', '');
            return JSON.parse(r);
        } catch (err) {
            console.error(err);
            return { error: err?.error }
        }
    }
}

const DEBUG = true;

export default GPT4;