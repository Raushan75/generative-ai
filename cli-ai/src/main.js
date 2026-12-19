import { getApiKey, getSettingsFile, saveApiKey } from "./utils/file.utils.js";
import rl from "./utils/readline.js";
import { initGraph } from "./graph/graph.js";

async function askApiKey(){
    while(true){
        const apiKey = (await rl.question("Please enter your Groq api key: ")).trim()
        if(/^gsk_[A-Za-z0-9]+$/.test(apiKey)) return apiKey
        console.log('That does not look like a Groq api key (it should start with "gsk_").');
    }
}

async function main(){
    const settings = await getSettingsFile();
    if(!settings.apiKey){
        await saveApiKey(await askApiKey())
    }

    const res = await getApiKey()

    if(res.error){
        console.log("Invalid or expired api key");
        await saveApiKey(await askApiKey())
        return main()
    }
    await initGraph()
    rl.close()
}

export default main
