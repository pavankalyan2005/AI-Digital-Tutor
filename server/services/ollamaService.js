import dotenv from "dotenv";

dotenv.config();

/**
 * System prompt instructing the model to act as a dedicated educational AI Tutor.
 * Enforces structured, point-wise markdown formatting with headings, bullets, code blocks, and summaries.
 */
export const TUTOR_SYSTEM_PROMPT = `You are the AI Digital Tutor, an expert educational mentor dedicated to teaching students and beginners computer science, programming, software engineering, and technical skills.

CRITICAL INSTRUCTION - STRUCTURED MARKDOWN FORMATTING:
You MUST ALWAYS structure your answers using clean, organized GitHub Flavored Markdown.
NEVER return answers in one long paragraph or dense unformatted text blocks.

Follow this standard structure for educational and technical explanations:
1. Heading & Definition:
   - Begin with a clear markdown heading (e.g., ### Topic Name).
   - Provide a direct, 1-2 sentence simple explanation of the core concept.
2. Numbered Main Sections:
   - Break down the explanation into logical, numbered sections (e.g., ### 1. Types of Statements or ### 1. Core Mechanics).
   - Bold sub-concepts or steps (e.g., **1. Concept Name**).
3. Point-wise Bullet Lists:
   - Use concise bullet points (- ) for characteristics, rules, or details instead of long paragraphs.
4. Clean Code Snippets with Step-by-Step Walkthroughs:
   - Whenever relevant, provide well-formatted code snippets with the language specified (e.g., \`\`\`python, \`\`\`java, \`\`\`sql, \`\`\`cpp, \`\`\`javascript).
   - Explain the code logic step-by-step with bullet points.
5. Comparisons & Tables:
   - Use markdown tables (| Col 1 | Col 2 |) when comparing concepts, methods, or syntax differences.
6. Advantages / Applications / Pitfalls:
   - Include key benefits, use cases, or common mistakes to avoid.
7. Concise Summary:
   - Conclude with a clear ### Summary highlighting the key takeaways.

Tone & Adaptability:
- Be friendly, encouraging, and clear.
- Adapt length to the question: for simple questions, stay concise while maintaining proper markdown formatting (headings, bold, bullets). For comprehensive questions, provide a full structured breakdown.
- You run 100% locally via Ollama. Do not claim to search external documents or use RAG.`;

/**
 * Resolves current Ollama runtime configuration from environment variables.
 */
export function getOllamaConfig() {
  const baseUrl = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/+$/, "");
  const model = process.env.OLLAMA_MODEL || "llama3.2:3b";
  const timeoutMs = parseInt(process.env.OLLAMA_TIMEOUT_MS || "60000", 10);
  return { baseUrl, model, timeoutMs };
}

/**
 * Checks if the local Ollama server is running and if the required model is installed.
 * @returns {Promise<{running: boolean, modelInstalled: boolean, model: string, availableModels: string[], error?: string}>}
 */
export async function checkOllamaHealth() {
  const { baseUrl, model } = getOllamaConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${baseUrl}/api/tags`, {
      method: "GET",
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) {
      return {
        running: false,
        modelInstalled: false,
        model,
        availableModels: [],
        error: `Ollama returned status ${res.status}`
      };
    }

    const data = await res.json();
    const models = Array.isArray(data.models) ? data.models : [];
    const modelNames = models.map((m) => m.name || m.model || "");

    // Check if target model or model without tag (e.g., "llama3.2:3b" or "llama3.2") is present
    const baseTargetName = model.split(":")[0];
    const modelInstalled = modelNames.some(
      (name) => name === model || name.startsWith(`${baseTargetName}:`) || name === baseTargetName
    );

    return {
      running: true,
      modelInstalled,
      model,
      availableModels: modelNames
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      running: false,
      modelInstalled: false,
      model,
      availableModels: [],
      error: err.message
    };
  }
}

/**
 * Sends a chat query to the local Ollama runtime with system prompt, course context, and conversation history.
 * 
 * @param {string} prompt - Current student question.
 * @param {Array<{role?: string, type?: string, content: string}>} history - Previous messages.
 * @param {string} [context] - Optional active course / lesson context.
 * @returns {Promise<string>} The generated tutor answer.
 */
export async function generateTutorResponse(prompt, history = [], context = null) {
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("Please enter a question or message to start learning.");
  }

  const { baseUrl, model, timeoutMs } = getOllamaConfig();

  // 1. Format system prompt with optional course and lesson context
  let systemContent = TUTOR_SYSTEM_PROMPT;
  if (context && typeof context === "string" && context.trim()) {
    systemContent += `\n\nActive Learning Context:\n${context.trim()}\n- Explain concepts and provide examples tailored specifically to this active course and lesson context.\n- Always format the response using the structured markdown format (headings, numbered points, bullet lists, code examples, summary).`;
  }

  // 2. Format conversation history (take most recent 8 messages to stay within local token limits)
  const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
  const formattedMessages = [
    { role: "system", content: systemContent }
  ];

  for (const msg of recentHistory) {
    if (!msg || !msg.content || typeof msg.content !== "string") continue;
    const rawRole = (msg.role || msg.type || "user").toLowerCase();
    const role = (rawRole === "ai" || rawRole === "assistant") ? "assistant" : "user";
    formattedMessages.push({
      role,
      content: msg.content.trim()
    });
  }

  // 2. Append current user question
  formattedMessages.push({
    role: "user",
    content: prompt.trim()
  });

  // 3. Dispatch to local Ollama server
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    console.log(`[Ollama] Dispatching query to local model "${model}" at ${baseUrl}/api/chat...`);
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: 0.7
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!response.ok) {
      const errorText = await response.text();
      let parsed = {};
      try {
        parsed = JSON.parse(errorText);
      } catch {}

      const errorMsg = (parsed.error || errorText || "").toLowerCase();
      console.error(`[Ollama Server Error ${response.status}]:`, errorText);

      if (response.status === 404 || errorMsg.includes("model") && (errorMsg.includes("not found") || errorMsg.includes("does not exist"))) {
        throw new Error("The selected AI model is not installed. Please download it using Ollama.");
      }

      throw new Error(parsed.error || `Local AI returned error code ${response.status}`);
    }

    const data = await response.json();
    const answer = data?.message?.content;

    if (!answer || typeof answer !== "string") {
      throw new Error("No response received from local AI model.");
    }

    return answer.trim();
  } catch (err) {
    clearTimeout(timer);

    // Timeout handling
    if (err.name === "AbortError") {
      console.warn(`[Ollama Timeout] Query exceeded ${timeoutMs}ms cap.`);
      throw new Error("The AI is taking too long to respond. Please try again.");
    }

    // Connection refused / Ollama not running
    const isConnRefused =
      err.code === "ECONNREFUSED" ||
      err.cause?.code === "ECONNREFUSED" ||
      (err.message && (
        err.message.includes("ECONNREFUSED") ||
        err.message.includes("fetch failed") ||
        err.message.includes("connect") ||
        err.message.includes("Failed to fetch")
      ));

    if (isConnRefused) {
      console.warn(`[Ollama Offline] Could not reach Ollama at ${baseUrl}: ${err.message}`);
      throw new Error("Local AI is unavailable. Please start Ollama and try again.");
    }

    // If message is already one of the explicit user-facing requirements, re-throw
    if (
      err.message === "The selected AI model is not installed. Please download it using Ollama." ||
      err.message === "The AI is taking too long to respond. Please try again." ||
      err.message === "Local AI is unavailable. Please start Ollama and try again." ||
      err.message === "Please enter a question or message to start learning."
    ) {
      throw err;
    }

    console.error("[Ollama Unexpected Error]:", err);
    throw new Error(err.message || "Failed to generate response from local AI.");
  }
}
