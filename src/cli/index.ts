import { weatherAgent } from "@/mastra/agents";
import { MastraAgent } from "@ag-ui/mastra";
import * as readline from 'readline/promises';

async function startCLI() {
  console.log("🤖 Romanian Chat CLI started!");
  console.log("Connected to the same agent as the web interface");
  console.log("Try asking for weather, or tell me to write a proverb");
  console.log("Type 'exit' to quit\n");
  
  // 🔗 Same agent as web interface!
  const agent = new MastraAgent({
    agent: weatherAgent,
  });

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
      
      // Event handling for rich CLI experience
      await agent.runAgent({ text: userInput }, {
        onTextMessageContentEvent({ event }) {
          process.stdout.write(event.delta);
        },
        onToolCallStartEvent({ event }) {
          console.log(`\n🔧 Using tool: ${event.toolCallName}`);
        },
        onStateSnapshotEvent({ event }) {
          if (event.snapshot.proverbs?.length) {
            console.log(`\n📝 Current proverbs: ${event.snapshot.proverbs.length}`);
          }
        },
        onTextMessageEndEvent() {
          console.log("\n");
        }
      });
      
    } catch (error) {
      console.error("❌ Error:", error);
    }
  }
  
  rl.close();
}

startCLI().catch(console.error); 