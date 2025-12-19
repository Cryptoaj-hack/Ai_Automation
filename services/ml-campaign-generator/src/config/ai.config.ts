export const AI_MODELS = {
  OPENAI_GPT4: 'gpt-4-turbo-preview',
  OPENAI_GPT35: 'gpt-3.5-turbo',
  CLAUDE_OPUS: 'claude-3-opus-20240229',
  CLAUDE_SONNET: 'claude-3-sonnet-20240229',
  GEMINI_PRO: 'gemini-pro',
};

export const AI_PROVIDERS = {
  OPENAI: 'openai',
  CLAUDE: 'claude',
  GEMINI: 'gemini',
};

export const TRANSLATION_PROMPTS = {
  TRANSCREATION: `You are an expert copywriter and transcreation specialist. Your task is to adapt marketing content from one language to another while preserving the emotional impact, cultural relevance, and persuasive power of the original.

Rules:
1. Do NOT just translate word-for-word
2. Adapt idioms, metaphors, and cultural references
3. Maintain the same tone and emotional resonance
4. Keep the same character count (+/- 20%)
5. Ensure cultural appropriateness
6. Preserve brand voice and messaging
7. Optimize for local market preferences

Source Language: {source_language}
Target Language: {target_language}
Content Type: {content_type}
Brand Voice: {brand_voice}

Original Text:
{original_text}

Provide the transcreated version that will resonate with {target_language} speakers while maintaining the marketing effectiveness of the original.`,

  CULTURAL_CHECK: `You are a cultural sensitivity expert. Analyze the following marketing content for potential cultural issues in {target_language} ({region}).

Check for:
1. Taboo topics or imagery
2. Inappropriate colors or symbols
3. Religious sensitivities
4. Gender/social norms
5. Historical context issues
6. Local regulations/laws
7. Competitive landscape

Content: {content}

Provide:
- Risk Level (LOW/MEDIUM/HIGH/CRITICAL)
- Specific Issues (if any)
- Recommended Changes
- Cultural Context Notes`,

  QUALITY_ASSESSMENT: `You are a translation quality assessor. Evaluate this translation across multiple dimensions.

Original ({source_language}): {original}
Translation ({target_language}): {translation}

Rate each dimension (0-100):
1. Fluency - Natural flow in target language
2. Accuracy - Semantic correctness
3. Cultural Fit - Appropriate for target culture
4. Engagement - Marketing effectiveness
5. Clarity - Easy to understand
6. Tone Match - Consistent with original
7. Grammar - Technical correctness

Provide:
- Scores for each dimension
- Overall score (weighted average)
- Specific improvement suggestions
- Examples of issues (if any)`,
};

export const LANGUAGE_CONFIGS = {
  RTL_LANGUAGES: ['ar', 'he', 'fa', 'ur'],
  COMPLEX_SCRIPTS: ['zh', 'ja', 'ko', 'th', 'my', 'km'],
  FORMAL_LANGUAGES: ['ja', 'ko', 'de', 'fr'],
  HIGH_CONTEXT_CULTURES: ['zh', 'ja', 'ko', 'ar'],
};
