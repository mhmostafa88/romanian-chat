import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

// Types for our pronunciation tools
interface SyllableAnalysis {
  syllables: string[];
  stressedSyllableIndex: number;
  diacritics: Array<{
    letter: string;
    position: number;
    pronunciation: string;
  }>;
}

interface PhoneticGuide {
  pattern: string;
  rule: string;
  examples: string[];
}

interface PhoneticResult {
  original: string;
  ipa: string;
  soundRules: PhoneticGuide[];
}

// Schema definitions
export const SyllableAnalysisSchema = z.object({
  syllables: z.array(z.string()),
  stressedSyllableIndex: z.number(),
  diacritics: z.array(z.object({
    letter: z.string(),
    position: z.number(),
    pronunciation: z.string()
  }))
});

export const PhoneticGuideSchema = z.object({
  pattern: z.string(),
  rule: z.string(),
  examples: z.array(z.string())
});

export const PhoneticResultSchema = z.object({
  original: z.string(),
  ipa: z.string(),
  soundRules: z.array(PhoneticGuideSchema)
});

// Export types
export type { SyllableAnalysis, PhoneticGuide, PhoneticResult };

// 1. Word Analysis Tool
export const wordAnalysisTool = createTool({
  id: 'analyze-romanian-word',
  description: 'Analyze Romanian word structure, syllables, and stress pattern',
  inputSchema: z.object({
    word: z.string().describe('Romanian word to analyze')
  }),
  outputSchema: SyllableAnalysisSchema,
  execute: async ({ context }) => {
    return await analyzeWord(context.word);
  }
});

// 2. Pronunciation Rules Tool
export const pronunciationRulesTool = createTool({
  id: 'get-pronunciation-rules',
  description: 'Get Romanian pronunciation rules for specific patterns',
  inputSchema: z.object({
    pattern: z.string().describe('Sound pattern or letter combination')
  }),
  outputSchema: z.array(PhoneticGuideSchema),
  execute: async ({ context }) => {
    return await getPronunciationRules(context.pattern);
  }
});

// 3. Phonetic Transcription Tool
export const phoneticTranscriptionTool = createTool({
  id: 'get-phonetic-transcription',
  description: 'Convert Romanian text to IPA phonetic transcription',
  inputSchema: z.object({
    text: z.string().describe('Romanian text to transcribe')
  }),
  outputSchema: PhoneticResultSchema,
  execute: async ({ context }) => {
    return await getPhoneticTranscription(context.text);
  }
});

// Implementation functions
async function analyzeWord(word: string): Promise<SyllableAnalysis> {
  const commonWords: Record<string, SyllableAnalysis> = {
    'făină': {
      syllables: ['fă', 'i', 'nă'],
      stressedSyllableIndex: 1,
      diacritics: [
        {
          letter: 'ă',
          position: 1,
          pronunciation: 'schwa sound like "a" in "about"'
        },
        {
          letter: 'ă',
          position: 4,
          pronunciation: 'schwa sound like "a" in "about"'
        }
      ]
    },
    'mulțumesc': {
      syllables: ['mul', 'țu', 'mesc'],
      stressedSyllableIndex: 2,
      diacritics: [
        {
          letter: 'ț',
          position: 3,
          pronunciation: 'ts sound like "ts" in "cats"'
        }
      ]
    },
    'bună': {
      syllables: ['bu', 'nă'],
      stressedSyllableIndex: 0,
      diacritics: [
        {
          letter: 'ă',
          position: 3,
          pronunciation: 'schwa sound like "a" in "about"'
        }
      ]
    }
  };

  const info = commonWords[word.toLowerCase()];
  if (!info) {
    throw new Error(`Word analysis not implemented for: ${word}`);
  }

  return info;
}

async function getPronunciationRules(pattern: string): Promise<PhoneticGuide[]> {
  const rules: Record<string, PhoneticGuide[]> = {
    'ce': [{
      pattern: 'ce/ci',
      rule: 'Pronounced as "che/chi" in English. The "c" becomes soft before "e" and "i".',
      examples: [
        'ce [tʃe] - what',
        'cine [ˈtʃine] - who',
        'cercei [tʃerˈtʃej] - earrings'
      ]
    }],
    'ci': [{
      pattern: 'ce/ci',
      rule: 'Pronounced as "che/chi" in English. The "c" becomes soft before "e" and "i".',
      examples: [
        'cine [ˈtʃine] - who',
        'ciocolată [tʃokoˈlatə] - chocolate',
        'cinci [tʃintʃʲ] - five'
      ]
    }],
    'ă': [{
      pattern: 'ă',
      rule: 'Pronounced as a schwa sound, similar to the "a" in "about" or "ago"',
      examples: [
        'masă [ˈmasə] - table',
        'română [roˈmɨnə] - Romanian',
        'făină [fəˈinə] - flour'
      ]
    }],
    'ș': [{
      pattern: 'ș',
      rule: 'Pronounced as "sh" in English "ship"',
      examples: [
        'și [ʃi] - and',
        'școală [ˈʃkoalə] - school',
        'așa [aˈʃa] - like this'
      ]
    }]
  };

  const foundRules = rules[pattern.toLowerCase()];
  if (!foundRules) {
    throw new Error(`Pronunciation rules not found for pattern: ${pattern}`);
  }

  return foundRules;
}

async function getPhoneticTranscription(text: string): Promise<PhoneticResult> {
  const transcriptions: Record<string, PhoneticResult> = {
    'bună ziua': {
      original: 'bună ziua',
      ipa: 'ˈbunə ˈzi.wa',
      soundRules: [
        {
          pattern: 'ă',
          rule: 'Final ă is pronounced as a schwa [ə]',
          examples: ['casă [ˈka.sə]', 'masă [ˈma.sə]']
        },
        {
          pattern: 'ua',
          rule: 'The combination "ua" forms two syllables [i.wa]',
          examples: ['ziua [ˈzi.wa]', 'steaua [ˈste̯a.wa]']
        }
      ]
    },
    'mulțumesc': {
      original: 'mulțumesc',
      ipa: 'mulʦuˈmesk',
      soundRules: [
        {
          pattern: 'ț',
          rule: 'The letter ț is pronounced as [ʦ]',
          examples: ['țară [ˈʦarə]', 'ați [ˈaʦʲ]']
        },
        {
          pattern: 'sc',
          rule: 'Final -sc is pronounced as [sk]',
          examples: ['românesc [romɨˈnesk]', 'vorbesc [vorˈbesk]']
        }
      ]
    }
  };

  const result = transcriptions[text.toLowerCase()];
  if (!result) {
    throw new Error(`Phonetic transcription not implemented for: ${text}`);
  }

  return result;
}