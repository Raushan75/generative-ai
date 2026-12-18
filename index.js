import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
import rl from "node:readline/promises";
import { tool, createAgent } from "langchain";
import { StateGraph, START, END } from "@langchain/langgraph";
import { z } from "zod";
dotenv.config();
const events = [];
const createEventTool = tool(
  async function ({ date, title, description }) {
    console.log("Creating Event:", { date, title, description });

    events.push({
      date,
      title,
      description,
    });
    return "Event Created";
  },
  {
    name: "createEvent",
    description: "Createsa new event with a date, title, description",
    schema: z.object({
      date: z.string(),
      title: z.string(),
      description: z.string(),
    }),
  },
);

const getEventTool = tool(
  async function ({}) {
    console.log("Retriving events:", events);

    return JSON.stringify(events);
  },
  {
    name: "getEvent",
    description: "Retrive all events",
    schema: z.object({}),
  },
);
const readline = rl.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// const userInput = await readline.question("Enter your input:")

// console.log(userInput);
// readline.close()

const model = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.GROQ_API_KEY,
});

async function LLMNode(state) {
  console.log("LLMNode", state);
  return {
    messages: [
      ...state.messages,
      {
        role: "assistant",
        content: "Hello user",
      },
    ],
  };
}

const graph = new StateGraph(
  z.object({
    messages: z.array(z.any()),
  }),
)
  .addNode("LLMNode", LLMNode)
  .addEdge(START, "LLMNode")
  .addEdge("LLMNode", END)
  .compile();

const graphResult = await graph.invoke({
  messages: [
    {
      role: "user",
      content: "Hello, world",
    },
  ],
});
console.log(graphResult);

// const agent = createAgent({
//   model,
//   tools:[createEventTool,getEventTool]
// })

// while(true){
//   const userInput = await readline.question("Enter your input");
//   const stream = await agent.stream({
//     messages:[
//       {
//        role:"user",
//        content:userInput
//       }
//     ]
//   },{streamMode:"messages"})
//   for await (const [chunk] of stream){
//     process.stdout.write(chunk.content)
//   }
//   process.stdout.write("\n")
// }
// const messages = [];
// while (true) {
//   const userInput = await readline.question("Enter the input:");
//   //   const res = await model.invoke(userInput);
//   messages.push({
//     role: "user",
//     content: userInput,
//   });
//   const stream = await model.stream(messages);

//   let aiMessage = "";
//   for await (const chunk of stream) {
//     // console.log(chunk.content);
//     aiMessage += chunk.content;
//     process.stdout.write(chunk.content);
//   }
//   messages.push({
//     role: "assistant",
//     content: aiMessage,
//   });
//   process.stdout.write("\n");
// }
