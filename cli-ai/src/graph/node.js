import {ChatGroq} from "@langchain/groq"
import { getSettingsFile } from "../utils/file.utils.js"
import {AIMessage} from "langchain"
import { upsertTools } from "../ai/tools/file.tools.js"; 
export async function LLMNode(state,config){
    


    const model = new ChatGroq({
      model: "openai/gpt-oss-120b",
      apiKey: (await getSettingsFile()).apiKey,
    });

    const modelWithTool = model.bindTools([upsertTools])
    const stream = await modelWithTool.stream(state.messages)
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