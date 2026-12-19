import {ChatGroq} from "@langchain/groq"
import { getSettingsFile } from "../utils/file.utils.js"
import {AIMessage} from "langchain"
export async function LLMNode(state){

    const model = new ChatGroq({
      model: "openai/gpt-oss-120b",
      apiKey: (await getSettingsFile()).apiKey,
    });
    const stream = await model.stream(state.messages)
    process.stdout.write("[AI]:")

    let aiMessage =""
    for await (const chunk of stream){
        process.stdout.write(chunk.text)
        aiMessage +=chunk.text
    }
    // End the line, otherwise readline erases the reply when it draws the next prompt
    process.stdout.write("\n\n")
    return {
        messages:[
            ...state.messages,
            new AIMessage(aiMessage)
        ]
    }
}