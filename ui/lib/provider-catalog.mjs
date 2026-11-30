export const providers = {
  openai: { name: "OpenAI", model: "gpt-5-mini", label: "GPT-5 mini" },
  claude: { name: "Claude", model: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
  gemini: { name: "Gemini", model: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
};

const geminiFlashLite = { name: "Gemini", model: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" };

/** @param {keyof typeof providers} provider */
export function modelsForProvider(provider) {
  return provider === "gemini" ? [providers.gemini, geminiFlashLite] : [providers[provider]];
}

/** @param {unknown} value @returns {value is keyof typeof providers} */
export function isProvider(value) {
  return typeof value === "string" && Object.hasOwn(providers, value);
}

/** @param {unknown} provider */
export function providerProbeTimeoutMs(provider) {
  return provider === "gemini" ? 90_000 : 20_000;
}

/** The workflows carry the exact model ID in their existing model field. */
export function providerForModel(/** @type {string} */ model) {
  if (model === providers.claude.model) return "claude";
  if (modelsForProvider("gemini").some(option => option.model === model)) return "gemini";
  return "openai";
}
