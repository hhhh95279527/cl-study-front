import "dotenv/config";

export type LLMProvider = "ollama" | "deepseek";
const provider = (process.env.LLM_PROVIDER || "ollama") as LLMProvider;

const ollamaConfig = {
  provider: "ollama" as LLMProvider,
  apiKey: "ollama",
  baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  model: process.env.OLLAMA_MODEL || "qwen3.5:0.8b",
  temperature: 0.7,
  label: "Ollama 本地",
};

const deepseekConfig = {
  temperature: 0.7,
  provider: "deepseek" as LLMProvider,
  apiKey: process.env.DEEPSEEK_API_KEY || "",
  baseURL: "https://api.deepseek.com/v1",
  model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
  label: "DeepSeek 云端",
};

export const llmConfig = provider === "deepseek" ? deepseekConfig : ollamaConfig;

export const config = {
  llm: llmConfig,
  agent: {
    temperature: parseFloat(process.env.CHAT_TEMPERATURE || "0.7"),
    maxIterations: parseInt(process.env.MAX_ITERATIONS || "6"),
  },
  weather: { apiKey: process.env.WEATHER_API_KEY || "" },
};

console.log(
  `\n大模型：${llmConfig.label} → ${llmConfig.model}\n   Provider: ${provider}`
);
