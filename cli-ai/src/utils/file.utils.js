import fs from 'fs/promises'
import { CONFIG_DIR } from './constant.js'
import path from 'path'

export async function getSettingsFile(){
    await fs.mkdir(CONFIG_DIR,{recursive:true})

    const settingsFilePath = path.join(CONFIG_DIR,"settings.json")

    let content
    try {
        content = await fs.readFile(settingsFilePath,"utf-8")
    } catch (error) {
        // Only create the file when it doesn't exist; never overwrite an existing one
        if (error.code !== "ENOENT") throw error
        await fs.writeFile(settingsFilePath,JSON.stringify({}))
        return {}
    }

    try {
        return JSON.parse(content)
    } catch (error) {
        throw new Error(`Invalid JSON in ${settingsFilePath}: ${error.message}`, { cause: error })
    }
}


export async function saveApiKey(apiKey){
    const settingsFilePath = path.join(CONFIG_DIR,"settings.json")
    const settingsContent = await getSettingsFile()

    await fs.writeFile(settingsFilePath,JSON.stringify({
        ...settingsContent,
        apiKey
    }))
}

export async function getApiKey(){
    const settings = await getSettingsFile()
    return settings.apiKey || null
}