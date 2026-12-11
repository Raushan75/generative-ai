import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
import rl from "node:readline/promises";
dotenv.config();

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
while (true) {
  const userInput = await readline.question("Enter the input:");
  //   const res = await model.invoke(userInput);
  const stream = await model.stream([
    {
      role: "user",
      content: userInput,
    },
  ]);
  for await (const chunk of stream) {
    // console.log(chunk.content);
    process.stdout.write(chunk.content);
  }
  process.stdout.write("\n");
}
