
// Ideally, this should be in an environment variable (process.env.GEMINI_API_KEY)
const API_KEY = "AIzaSyCxsiOL99W584qIe5KpIUJbDw_wM8WY0Ho";

// Using v1beta as it is the standard for gemini-1.5-flash to avoid 404s
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export interface GenerationResult {
  text: string;
  tokensUsed?: number;
  durationMs: number;
}

/**
 * Generate text using Google Gemini API via direct REST call
 * @param prompt The input prompt for the AI
 * @returns An object containing the generated text, estimated tokens, and duration
 */
export const generateText = async (prompt: string): Promise<GenerationResult> => {
  const startTime = Date.now();
  
  try {
    const url = `${API_URL}?key=${API_KEY}`;
    
    console.log("Calling Gemini API:", url); // Debug log

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        // Optional: Safety settings can be adjusted here if needed
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error Response:", errorText);
      throw new Error(`Gemini API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    
    // v1beta response structure: { candidates: [ { content: { parts: [ { text: "..." } ] } } ] }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      // Sometimes it returns 'promptFeedback' if blocked
      if (data.promptFeedback) {
        console.warn("Prompt Feedback:", data.promptFeedback);
        throw new Error(`Gemini blocked the prompt: ${JSON.stringify(data.promptFeedback)}`);
      }
      throw new Error("No text content in Gemini response");
    }

    const durationMs = Date.now() - startTime;
    const tokensUsed = Math.ceil(text.length / 4);

    return {
      text,
      tokensUsed,
      durationMs,
    };
  } catch (error) {
    console.error("Error generating text with Gemini:", error);
    // Re-throw with more context
    throw new Error(`Gemini API Failed: ${error instanceof Error ? error.message : String(error)}`);
  }
};
