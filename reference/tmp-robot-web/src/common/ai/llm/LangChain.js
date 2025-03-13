import { ReadableStream } from "web-streams-polyfill";
global.ReadableStream = ReadableStream;

import { HumanMessage } from '@langchain/core/messages';
import { StructuredOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { RunnableSequence } from '@langchain/core/runnables';
import { ChatOpenAI } from '@langchain/openai';
import { z } from "zod";
import { printJsonWithPrefix } from '../../util/logger.js';

const DEFAULT_SYSTEM_PROMPT = `You are an AI assistant on robot. Your name is Hel-Ro.`

const OPTIONS = {
    apiKey: process.env.OPENAI_API_KEY,  // openAIApiKey or azureOpenAIApiKey also works
    azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT,
    azureOpenAIApiVersion: process.env.AZURE_OPENAI_API_VERSION,
    azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_DEPLOYMENT_NAME,
    model: process.env.OPENAI_MODEL,
    azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_INSTANCE_NAME,
}

class LangChain {
    constructor(name, enableHistory = true) {
        this.name = name;
        this.enableHistory = enableHistory;
        this.updatePrompt();
    }

    updatePrompt = (promptText = DEFAULT_SYSTEM_PROMPT) => {
        this.promptText = promptText;
    }

    process = async (data) => {
        try {
            DEBUG && console.log(`⛓️ process()`);

            const chatModel = new ChatOpenAI({
                verbose: false,
                temperature: 0.9,
                maxTokens: 3000,    // JSON is cut 
                ...OPTIONS,
            });

            DEBUG_INFO && console.log(`⛓️ this.promptText`, this.promptText);
            DEBUG_INFO && console.log(`⛓️ this.name is ${this.name}`);

            const message = [
                ["system", `${this.promptText}\n{format_instructions}`],
                new HumanMessage({
                    content: [
                        {
                            type: "text",
                            text: data.question,
                        },
                        {
                            type: "image_url",
                            image_url: data.imageUrl,
                        },
                    ],
                })
            ]
            DEBUG_INFO && console.log('message', message);

            const promptTemplate = ChatPromptTemplate.fromMessages(message);

            const parser = StructuredOutputParser.fromZodSchema(
                z.object({
                    title: z.string().describe("The headline title about current task. return 'none' if no title available."),
                    description: z.string().describe("The subtitle or description about current task. return 'none' if no description available."),
                    data: z.object({
                        answer: z.string().describe("answer to the user's question or explain why you have got such an instruction if you have one in this result. return 'none' if no answer available."),
                        instruction: z.string().describe("instruction to robot task. return 'none' if no instruction available."),
                        skill: z.string().describe("skill used for robot task. return 'none' if no skill available."),
                        objects: z.array(z.object({
                            object: z.string().describe("object you see. return 'none' if no object."),
                            position: z.array(z.number()).describe("object location [x1, y1, x2, y2]"),
                            property: z.string().describe("what object is. Particularly, how to use the object in this scene, if related. . return 'none' if no property."),
                            p: z.number().describe("probability of the object is. return -1 if not available."),
                            state: z.string().describe("object state related to how to use the object in this scene, if related. . return 'none' if no state available."),
                        })).describe("array of all objects you can see, if any"),
                        summary: z.string().describe("what you will do. return 'none' if no summary available."),
                        plans: z.array(
                            z.object({
                                plan: z.string().describe("task what robot does. return 'none' if no plan."),
                                skill: z.string().describe("which robot skill is required to this task. return 'none' if no skill available."),
                                status: z.string().describe("the current task status among 'INVESTIGATING', 'READY', 'PROCESSING', 'COMPLETED', 'FAILED', 'REMOVED'"),
                                reason: z.string().describe("why this task is needed or why this task is failed or re-planned. return 'none' if no reason."),
                                alternative: z.string().describe("alternative plan if the task failed or re-planned. return 'none' if no altertive."),
                                extra: z.object({
                                    retry: z.number("how many times the robot tries this task")
                                })
                            }).describe("the ordered plans to achieve user's instruction.")
                        )
                        // , imageUrl: z.string().describe("imageURL starting with 'data:image/jpeg;base64,...', an image that you see, if you have. return 'none' if you do not have.")
                    })
                })
            );

            const formatInstructions = `${parser?.getFormatInstructions()}`; //.replace('```json', '```')}`;

            const chain = RunnableSequence.from([
                promptTemplate,
                chatModel,
                parser,
            ])

            const param = {
                question: data.question,
                ...data.keyValues,
                format_instructions: formatInstructions,
            }

            DEBUG_INFO && console.log(`⛓️ data:`, printJsonWithPrefix({ question: data.question, ...data.keyValues }));
            const r = await chain.invoke(param);
            DEBUG && console.log(`⛓️ result:`, printJsonWithPrefix(r));
            return r;
        } catch (err) {
            console.error(err);
            console.log(`⛓️❌---OutputParserExcetion---`)
            return { isFailed: true, error: err?.error, llmOutput: err.llmOutput }
        }
    }
}

const DEBUG = true;
const DEBUG_INFO = false;

export default LangChain;