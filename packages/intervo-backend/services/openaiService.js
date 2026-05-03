const { ChatOpenAI } = require("@langchain/openai");
const { HumanMessage, SystemMessage } = require("@langchain/core/messages");

class OpenAIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }
  }

  async handleStream(prompt, config = {}) {
    try {
      const {
        model = "gpt-4o-mini",
        temperature = 0.7,
        maxTokens = 150,
        systemPrompt = "You are a helpful voice assistant. Keep responses concise and natural.",
        tools = null,
        toolChoice = "auto"
      } = config;

      const modelConfig = {
        modelName: model,
        temperature,
        maxTokens,
        openAIApiKey: this.apiKey,
      };

      // Add tools if provided
      if (tools && tools.length > 0) {
        modelConfig.tools = tools;
        modelConfig.toolChoice = toolChoice;
      }

      const model = new ChatOpenAI(modelConfig);

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(prompt)
      ];

      const response = await model.invoke(messages);

      // Check if the response contains tool calls
      if (response.toolCalls && response.toolCalls.length > 0) {
        return {
          content: response.content || "",
          toolCalls: response.toolCalls,
          requiresToolCall: true
        };
      }

      return response.content || "";
    } catch (error) {
      console.error("Error interacting with OpenAI:", error);
      throw new Error("Failed to process request with OpenAI service");
    }
  }

  async executeToolCall(toolName, toolArgs, tools) {
    try {
      const tool = tools.find(t => t.name === toolName);
      if (!tool) {
        throw new Error(`Tool ${toolName} not found`);
      }

      return await tool.execute(toolArgs);
    } catch (error) {
      console.error(`Error executing tool ${toolName}:`, error);
      throw error;
    }
  }
}

module.exports = new OpenAIService();
