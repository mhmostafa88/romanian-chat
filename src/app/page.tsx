"use client";

import { useCoAgent } from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { AgentState as AgentStateSchema } from "@/mastra/agents";
import { z } from "zod";

type AgentState = z.infer<typeof AgentStateSchema>;

export default function CopilotKitPage() {
  const themeColor = "#dc2626"; // Romanian red color

  return (
    <main style={{ "--copilot-kit-primary-color": themeColor } as CopilotKitCSSProperties}>
      <MainContent themeColor={themeColor} />
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Romanian Pronunciation Assistant",
          initial: "Bună ziua! 👋 I'm your Romanian pronunciation assistant. I can help you with:\n\n🗣️ **Word Analysis** - Break down words into syllables and stress patterns\n📝 **Pronunciation Rules** - Explain specific Romanian pronunciation patterns\n🔤 **Phonetic Transcription** - Convert text to IPA notation\n\nTry asking me:\n- \"How do you pronounce mulțumesc?\"\n- \"What are the pronunciation rules for ț?\"\n- \"Can you give me the IPA for bună ziua?\"\n- \"Analyze the word făină\"\n\nCe doriți să învățați? (What would you like to learn?)"
        }}
      />
    </main>
  );
}

function MainContent({ themeColor }: { themeColor: string }) {
  // 🪁 Shared State: https://docs.copilotkit.ai/coagents/shared-state
  const {state} = useCoAgent<AgentState>({
    name: "Romanian Pronunciation Agent",
    initialState: {
      conversationHistory: [],
      userPreferences: {
        favoriteTopics: ["pronunciation", "phonetics", "Romanian language"]
      }
    },
  })

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="h-screen w-screen flex justify-center items-center flex-col transition-colors duration-300"
    >
      <div className="bg-white/20 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-white mb-2 text-center">Romanian Pronunciation Assistant</h1>
        <p className="text-gray-200 text-center italic mb-6">
          Master Romanian pronunciation with AI-powered tools
        </p>
        <hr className="border-white/20 my-6" />
        
        <div className="space-y-4">
          <div className="bg-white/10 p-4 rounded-lg">
            <h3 className="text-white font-semibold mb-2">🎯 Pronunciation Tools</h3>
            <p className="text-gray-200">
              Conversation history: {state.conversationHistory?.length || 0} messages
            </p>
            {state.userPreferences?.favoriteTopics?.length > 0 && (
              <p className="text-gray-200">
                Focus areas: {state.userPreferences.favoriteTopics.join(", ")}
              </p>
            )}
          </div>
          
          <div className="bg-white/10 p-4 rounded-lg">
            <h3 className="text-white font-semibold mb-2">🔧 Available Tools</h3>
            <ul className="text-gray-200 text-sm space-y-1">
              <li>• Word Analysis - Syllables, stress, diacritics</li>
              <li>• Pronunciation Rules - Pattern explanations</li>
              <li>• Phonetic Transcription - IPA conversion</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
