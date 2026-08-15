import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@langchain/core", "@langchain/langgraph", "@langchain/openai", "@langchain/ollama"],
};

export default nextConfig;
