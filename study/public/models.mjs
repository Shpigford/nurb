// Existing game tickets retain their original internal keys.
export const models={
  sonnet56:'Claude Sonnet 5.6',opus56:'Claude Opus 5.6',fable:'Claude Fable 5.2',
  gpt:'GPT-6.3 Astra',sol:'GPT-6.2 Sol',antigravity:'Gemini 4 Neon',grok:'Grok 4.7'
}
// Off the ballot. Older picks still name them.
export const retired={claude:'Claude Sonnet 5.5',opus:'Claude Opus 5.5'}
export const levels={medium:'Medium',high:'High',xhigh:'XHigh'}
export const getName=key=>{const model=key.split(':')[0];return models[model]??retired[model]}
export const getLevel=key=>levels[key.split(':')[1]]
export const label=key=>getName(key)+' · '+getLevel(key)

export const versions={
  sonnet56:'claude-sonnet-5-6',opus56:'claude-opus-5-6',fable:'claude-fable-5-2',
  gpt:'gpt-6.3-astra',sol:'gpt-6.2-sol',antigravity:'gemini-4-neon',grok:'grok-4.7'
}
