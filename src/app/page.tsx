"use client";

import { useCoAgent } from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { AgentState as AgentStateSchema } from "@/mastra/agents";
import { z } from "zod";

type AgentState = z.infer<typeof AgentStateSchema>;

export default function CopilotKitPage() {
  const themeColor = "#6366f1";

  return (
    <main style={{ "--copilot-kit-primary-color": themeColor } as CopilotKitCSSProperties}>
      <MainContent themeColor={themeColor} />
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Romanian Chat",
          initial: "👋 Hi! I'm a simple chatbot. I can chat about anything you'd like to discuss.\n\nTry asking me about:\n- Your interests or hobbies\n- General questions\n- Just having a casual conversation\n\nWhat would you like to chat about?"
        }}
      />
    </main>
  );
}

function MainContent({ themeColor }: { themeColor: string }) {
  // 🪁 Shared State: https://docs.copilotkit.ai/coagents/shared-state
  const {state} = useCoAgent<AgentState>({
    name: "Simple Chat Agent",
    initialState: {
      conversationHistory: [],
      userPreferences: {
        favoriteTopics: []
      }
    },
  })

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="h-screen w-screen flex justify-center items-center flex-col transition-colors duration-300"
    >
      <div className="bg-white/20 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-white mb-2 text-center">Romanian Chat</h1>
        <p className="text-gray-200 text-center italic mb-6">
          A simple multi-client chatbot built with Mastra + CopilotKit
        </p>
        <hr className="border-white/20 my-6" />
        
        <div className="space-y-4">
          <div className="bg-white/10 p-4 rounded-lg">
            <h3 className="text-white font-semibold mb-2">💬 Chat Status</h3>
            <p className="text-gray-200">
              Conversation history: {state.conversationHistory?.length || 0} messages
            </p>
            {state.userPreferences?.favoriteTopics?.length > 0 && (
              <p className="text-gray-200">
                Favorite topics: {state.userPreferences.favoriteTopics.join(", ")}
              </p>
            )}
          </div>
          
          <div className="bg-white/10 p-4 rounded-lg">
            <h3 className="text-white font-semibold mb-2">🌐 Multi-Client Architecture</h3>
            <p className="text-gray-200 text-sm">
              This chatbot demonstrates shared state across multiple interfaces. 
              You can chat here in the web interface or use the CLI for the same conversation!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
