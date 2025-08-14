# Mastra Multi-Client AI Architecture Guide

**A comprehensive guide to building scalable AI applications using Mastra + AG-UI + CopilotKit**

## 🎯 Overview

This document captures the architecture patterns and guiding principles derived from a comprehensive study of multi-client AI applications using the Mastra framework. The approach enables **one AI agent that multiple interfaces can interact with simultaneously** while maintaining shared state and consistent behavior.

---

## 🏗️ Core Architecture Pattern

### The Revolutionary Concept

Traditional AI applications are single-interface only:
```
User → Web App → AI Model → Response
```

Our multi-client architecture enables **shared intelligence across interfaces**:
```
Web Client  ↘
CLI Client  → Same Agent State → AI Model → All Clients See Updates  
Mobile App  ↗
```

### Architecture Diagram

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Web Client    │    │   Mastra Agent   │    │   CLI Client    │
│  (CopilotKit)   │◄──►│   + AG-UI        │◄──►│   (Terminal)    │
│                 │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                        │                        │
        └────────────────────────┼────────────────────────┘
                                 │
                ┌─────────────────────────────────────────┐
                │           Shared State                  │
                │  ┌─────────────────────────────────┐    │
                │  │ Working Memory (Zod Schema)     │    │
                │  │ Type-Safe State Management      │    │
                │  │ Real-time Synchronization       │    │
                │  └─────────────────────────────────┘    │
                │           + Memory Persistence          │
                └─────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Core Framework Components
- **Mastra**: AI agent framework with workflow orchestration
- **AG-UI**: Agent User Interaction protocol for real-time communication  
- **CopilotKit**: React AI interface components with generative UI
- **Next.js**: React framework for web interface
- **Zod**: Schema validation for type-safe state management
- **LibSQL**: SQLite-compatible database for persistence

### Key Dependencies (Production Tested)
```json
{
  "@ag-ui/mastra": "0.0.4",
  "@ai-sdk/openai": "^1.3.22", 
  "@copilotkit/react-core": "1.9.3",
  "@copilotkit/react-ui": "1.9.3",
  "@copilotkit/runtime": "1.9.3",
  "@mastra/core": "0.10.15",
  "@mastra/libsql": "0.11.0",
  "@mastra/memory": "0.11.1",
  "zod": "^3.24.4"
}
```

---

## 🏁 Quick Start

### Project Initialization
```bash
# For new AG-UI applications that include Mastra
npx create-ag-ui-app@latest --mastra

# Alternative: Start from Next.js
npx create-next-app@latest your-app --typescript --tailwind --eslint --app
cd your-app
npm install @mastra/core @ag-ui/mastra @copilotkit/react-core @copilotkit/react-ui @copilotkit/runtime
```

### Project Structure
```
src/
├── app/
│   ├── api/
│   │   └── copilotkit/route.ts      # AG-UI ↔ CopilotKit bridge
│   ├── page.tsx                     # Web interface
│   └── layout.tsx                   # CopilotKit provider
├── cli/
│   └── index.ts                     # CLI interface
├── lib/
│   ├── state.ts                     # Shared state schema
│   └── types.ts                     # Data structures
├── mastra/
│   ├── agents/
│   │   ├── index.ts                 # Agent configuration
│   │   └── systemPrompt.ts          # Agent persona
│   ├── tools/
│   │   └── index.ts                 # Custom tools
│   └── index.ts                     # Mastra configuration
```

---

## 🧠 Pattern 1: Shared State Architecture

### State Schema Definition

**Core Principle**: Define once, use everywhere with type safety.

```typescript
// src/lib/state.ts
import { z } from "zod";

export const AgentStateSchema = z.object({
  projectName: z.string(),
  projectDescription: z.string(),
  users: z.array(UserSchema),
  tasks: z.array(TaskSchema),
});

export type AgentState = z.infer<typeof AgentStateSchema>;
```

### Data Structure Schemas
```typescript
// src/lib/types.ts
export const UserSchema = z.object({
  id: z.number(),
  role: z.string(),
  name: z.string(),
  email: z.string(),
  summary: z.string(),
  image: z.string(),
});

export const TaskSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  status: z.enum(["todo", "in-progress", "done"]),
  assignedTo: z.number(),
});
```

### Key Benefits
- **Type Safety**: TypeScript types automatically generated from Zod schemas
- **Validation**: All state changes validated at runtime
- **Consistency**: Same data structures across all clients
- **Scalability**: Easy to evolve schemas as requirements grow

---

## 🤖 Pattern 2: Agent Configuration

### Agent Setup with Working Memory

```typescript
// src/mastra/agents/index.ts
import { Agent } from "@mastra/core/agent";
import { LibSQLStore } from "@mastra/libsql";
import { Memory } from "@mastra/memory";
import { AgentStateSchema } from "@/lib/state";

export const chatAgent = new Agent({
  name: "Romanian Pronunciation Agent",
  tools: {
    wordAnalysisTool,
    pronunciationRulesTool,
    phoneticTranscriptionTool,
  },
  model: openai("gpt-4o"),
  instructions: systemPrompt,
  memory: new Memory({
    storage: new LibSQLStore({ url: "file::memory:" }),
    options: {
      workingMemory: {
        enabled: true,
        schema: AgentStateSchema, // 🎯 This enables shared state!
      },
    },
  }),
});
```

### Agent Persona Configuration

```typescript
// src/mastra/agents/systemPrompt.ts
export const systemPrompt = `
You are a specialized Romanian pronunciation assistant. Your primary expertise is helping users learn Romanian pronunciation through three main tools:

1. **Word Analysis Tool** - Break down Romanian words into syllables, identify stress patterns, and analyze diacritics
2. **Pronunciation Rules Tool** - Explain specific Romanian pronunciation patterns and rules  
3. **Phonetic Transcription Tool** - Convert Romanian text to IPA (International Phonetic Alphabet) notation

Always use the appropriate tools when users ask about pronunciation, provide clear educational explanations, and be encouraging and supportive for language learners.
`;
```

### Key Principles
- **Consistent Persona**: Same behavior across all client interfaces
- **Domain Language**: Use business terminology, not technical terms
- **Proactive Behavior**: Agent should anticipate user needs
- **Memory Abstraction**: Hide technical implementation details from users

---

## 🌐 Pattern 3: Web Interface Integration

### CopilotKit Setup

```typescript
// src/app/page.tsx
import { useCoAgent, useCopilotAction } from "@copilotkit/react-core";
import { CopilotSidebar } from "@copilotkit/react-ui";

export default function CopilotKitPage() {
  // 🪁 Shared State Connection
  const {state, setState} = useCoAgent<AgentState>({
    name: "chatAgent", // Must match agent name
    initialState: {
      conversationHistory: [],
      userPreferences: {
        favoriteTopics: ["pronunciation", "phonetics", "Romanian language"]
      },
    },
  });

  // 🎨 Generative UI for Tools
  useCopilotAction({
    name: "wordAnalysisTool",
    description: "Analyze Romanian word pronunciation and structure.",
    available: "frontend",
    parameters: [
      { name: "word", type: "string", required: true },
    ],
    render: ({ args }) => {
      return <WordAnalysisCard word={args.word} />
    },
  });

  return (
    <main>
      <YourMainContent />
      <CopilotSidebar
        defaultOpen={true}
        labels={{
          title: "AI Assistant",
          initial: "How can I help you today?"
        }}
      />
    </main>
  );
}
```

### API Route Configuration

```typescript
// src/app/api/copilotkit/route.ts
import { CopilotRuntime, copilotRuntimeNextJSAppRouterEndpoint } from "@copilotkit/runtime";
import { MastraAgent } from "@ag-ui/mastra";
import { mastra } from "@/mastra";

export const POST = async (req: NextRequest) => {
  // 🔗 Bridge Mastra agents to CopilotKit
  const runtime = new CopilotRuntime({
    agents: MastraAgent.getLocalAgents({ mastra }),
  });

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new ExperimentalEmptyAdapter(),
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};
```

### Key Features
- **Real-time State**: `useCoAgent` provides live connection to agent memory
- **Generative UI**: Tools can render custom React components
- **Type Safety**: Full TypeScript support for state and actions
- **Auto-Sync**: State changes appear instantly across all clients

---

## 💻 Pattern 4: CLI Interface Integration

### CLI Agent Connection

```typescript
// src/cli/index.ts
import { chatAgent } from "@/mastra/agents";
import { MastraAgent } from "@ag-ui/mastra";

async function chatLoop() {
  console.log("🤖 Romanian Pronunciation CLI started!");
  
  // 🔗 Same agent as web interface!
  const agent = new MastraAgent({
    agent: chatAgent,
  });

  // Event handling for rich CLI experience
  await agent.runAgent({}, {
    onTextMessageStartEvent() {
      process.stdout.write("🤖 Assistant: ");
    },
    onTextMessageContentEvent({ event }) {
      process.stdout.write(event.delta);
    },
    onToolCallStartEvent({ event }) {
      console.log("🔧 Tool call:", event.toolCallName);
    },
    onStateSnapshotEvent({ event }) {
      console.log("🔍 State snapshot:", event.snapshot);
    },
  });
}
```

### Key Benefits
- **Same Agent**: Identical behavior to web interface
- **Rich Events**: Detailed event system for debugging
- **State Visibility**: Real-time state snapshots for development
- **Development Tool**: Perfect for testing and debugging agents

---

## 🔧 Pattern 5: Custom Tools Development

### Tool Definition

```typescript
// src/mastra/tools/index.ts
import { tool } from "@mastra/core";
import { z } from "zod";

export const weatherTool = tool({
  id: "weatherTool",
  description: "Get weather information for a location",
  inputSchema: z.object({
    location: z.string(),
  }),
  outputSchema: z.object({
    temperature: z.number(),
    condition: z.string(),
    humidity: z.number(),
  }),
  execute: async ({ location }) => {
    // Tool implementation
    return {
      temperature: 70,
      condition: "sunny",
      humidity: 45,
    };
  },
});
```

### Tool Integration
- **Web Interface**: Tools can render custom UI components
- **CLI Interface**: Tools provide structured output
- **State Updates**: Tools can modify agent working memory
- **Type Safety**: Input/output schemas ensure correctness

---

## 📋 Implementation Checklist

### Phase 1: Foundation
- [ ] Initialize project with `npx create-ag-ui-app@latest --mastra`
- [ ] Install all required dependencies
- [ ] Set up environment variables (OpenAI API key)
- [ ] Create project structure following patterns

### Phase 2: Core Components  
- [ ] Define state schema with Zod
- [ ] Configure Mastra agent with working memory
- [ ] Create agent persona with system prompt
- [ ] Set up basic tools

### Phase 3: Web Interface
- [ ] Implement CopilotKit integration
- [ ] Set up AG-UI bridge API route
- [ ] Connect shared state with `useCoAgent`
- [ ] Add generative UI for tools

### Phase 4: CLI Interface
- [ ] Implement CLI with MastraAgent
- [ ] Add event handlers for rich experience
- [ ] Test state synchronization between interfaces
- [ ] Verify identical agent behavior

### Phase 5: Advanced Features
- [ ] Add complex tool implementations
- [ ] Implement memory persistence
- [ ] Add error handling and recovery
- [ ] Performance optimization

---

## 🎯 Key Success Metrics

### Technical Metrics
- **State Synchronization**: Changes in one client appear instantly in others
- **Type Safety**: No runtime type errors in state management
- **Performance**: Sub-second response times for agent interactions
- **Reliability**: Consistent agent behavior across all clients

### User Experience Metrics
- **Seamless Integration**: Users unaware of underlying complexity
- **Real-time Updates**: Immediate feedback on all interfaces
- **Consistency**: Same agent personality and capabilities everywhere
- **Debugging**: Rich development experience with CLI tools

---

## 🚀 Advanced Patterns

### Memory Persistence
```typescript
// Production memory configuration
storage: new LibSQLStore({ 
  url: process.env.DATABASE_URL ?? "file:./agent-memory.db" 
}),
```

### Multi-Agent Systems
```typescript
// Supporting multiple specialized agents
export const contentAgent = new Agent({
  name: "Content Agent",
  // ... configuration
});

export const dataAgent = new Agent({
  name: "Data Agent", 
  // ... configuration
});
```

### Event-Driven Architecture
```typescript
// Custom event handling for complex workflows
onCustomEvent({ event }) {
  // Handle domain-specific events
  // Update multiple state properties
  // Trigger cascading updates
}
```

---

## 🔍 Troubleshooting Guide

### Common Issues

**State Not Syncing Between Clients**
- Verify agent names match exactly across all clients
- Check that AgentStateSchema is identical everywhere
- Ensure working memory is enabled in agent configuration

**Type Errors in State Management**
- Regenerate types: `npx tsc --noEmit`
- Verify Zod schema matches TypeScript usage
- Check that all state updates follow schema validation

**Agent Behavior Inconsistencies**
- Ensure same agent instance used in all clients
- Verify system prompt is loaded correctly
- Check that tools are properly registered

**Performance Issues**
- Use persistent storage instead of memory
- Implement proper error handling in tools
- Add request debouncing for rapid state changes

---

## 📚 Next Steps & Extensions

### Immediate Enhancements
1. **Advanced UI Components**: Rich data visualization for state
2. **Tool Marketplace**: Pluggable tool system
3. **Multi-User Support**: Collaborative agent interactions
4. **Mobile Clients**: React Native integration

### Architecture Evolution
1. **Microservices**: Distribute agents across services
2. **Event Sourcing**: Complete audit trail of state changes
3. **GraphQL Integration**: Rich query capabilities for state
4. **Real-time Collaboration**: WebSocket-based live updates

### Production Considerations
1. **Authentication**: Secure multi-client access
2. **Rate Limiting**: Prevent abuse of agent endpoints
3. **Monitoring**: Comprehensive observability for agent behavior
4. **Scaling**: Handle multiple concurrent agent sessions

---

## 🎓 Learning Resources

### Essential Reading
- [Mastra Documentation](https://docs.mastra.ai)
- [CopilotKit Documentation](https://docs.copilotkit.ai)
- [AG-UI Package Documentation](https://www.npmjs.com/package/@ag-ui/mastra)

### Reference Implementation
- [Mastra PM Canvas Workshop](https://github.com/CopilotKit/mastra-pm-canvas) - The definitive reference
- [AG-UI + Mastra Tutorial Video](https://www.youtube.com/watch?v=tcLOncrG_ec) - Required viewing

### Best Practices
- Study the workshop progression from simple to complex
- Understand state schema evolution patterns
- Master the AG-UI protocol for custom clients
- Learn generative UI patterns for rich interactions

---

**🔑 Key Takeaway**: This architecture enables building AI applications that scale from simple tools to complex multi-user systems while maintaining consistency across all client interfaces. The shared state pattern is revolutionary for AI application development, enabling entirely new user experience paradigms.

---

*This guide represents battle-tested patterns from production applications. Each pattern has been validated through comprehensive workshop implementations and real-world usage.* 