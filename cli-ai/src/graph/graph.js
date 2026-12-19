import { StateGraph, START, END } from "@langchain/langgraph";
import * as z from "zod";
import { LLMNode } from "./node.js";
import rl from "../utils/readline.js";
import { HumanMessage, SystemMessage } from "langchain";

const stateFormate = z.object({
  messages: z.array(z.any()),
});

const graph = new StateGraph(stateFormate)
  .addNode("LLMNode", LLMNode)
  .addEdge(START, "LLMNode")
  .addEdge("LLMNode", END)
  .compile();

export async function initGraph() {
  let messages = [
    new SystemMessage(
      `You always res under 20 words. This is the absolute path ${process.cwd()}`,
    ),
  ];
  while (true) {
    const userInput = await rl.question("[User]:");
    if (userInput.toLowerCase() === "/bye") {
      break;
    }
    messages.push(new HumanMessage(userInput));
    const res = await graph.invoke(
      { messages },
      { context: { userName: "Raushan" } },
    );

    messages = res.messages;
  }
}
