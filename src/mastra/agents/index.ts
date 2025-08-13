import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
import { LibSQLStore } from "@mastra/libsql";
import { z } from "zod";
import { Memory } from "@mastra/memory";

// Simple state for conversation history
export const AgentState = z.object({
  conversationHistory: z.array(z.string()).default([]),
  userPreferences: z.object({
    name: z.string().optional(),
    favoriteTopics: z.array(z.string()).default([])
  }).default({})
});

export const chatAgent = new Agent({
  name: "Simple Chat Agent",
  tools: {}, // No tools for simplicity
  model: openai("gpt-4o"),
  instructions: `You are a friendly, helpful chatbot. Keep conversations natural and engaging.
  
  You can chat about any topic the user is interested in. Be conversational, ask follow-up questions, and remember details from the conversation.
  
  If someone asks about the weather, you can discuss it generally but explain you don't have access to live weather data.
  
  Keep responses concise but warm and helpful.`,
  memory: new Memory({
    storage: new LibSQLStore({ url: "file::memory:" }),
    options: {
      workingMemory: {
        enabled: true,
        schema: AgentState,
      },
    },
  }),
});

// Keep the old weatherAgent for backwards compatibility with existing code
export const weatherAgent = chatAgent;
