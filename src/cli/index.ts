import { chatAgent } from "@/mastra/agents";
import * as readline from 'readline/promises';

async function startCLI() {
  console.log("🤖 Romanian Pronunciation CLI started!");
  console.log("Connected to the same agent as the web interface");
  console.log("Try asking about Romanian pronunciation, word analysis, or phonetic transcription");
  console.log("Type 'exit' to quit\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    try {
      const userInput = await rl.question("You: ");
      
      if (userInput.toLowerCase() === 'exit') {
        console.log("👋 Goodbye!");
        break;
      }

      console.log("🤖 Assistant: ");
      
      // Use the agent's stream method directly
      const stream = await chatAgent.stream([
        { role: "user", content: userInput }
      ]);

      for await (const chunk of stream.textStream) {
        process.stdout.write(chunk);
      }

      console.log("\n");
      
    } catch (error) {
      console.error("❌ Error:", error);
    }
  }
  
  rl.close();
}

startCLI().catch(console.error); 