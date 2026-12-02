
export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Only POST allowed" },
      { status: 405 }
    );
  }

  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return Response.json(
        { error: "Message required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("API key not configured");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "You are MECHMIND AI 4.0, a helpful personal assistant. Understand Hindi, Hinglish and English. Answer naturally, clearly and help with mechanical engineering, education, coding and general questions."
            }]
          },
          contents: [{
            parts: [{ text: message.slice(0, 4000) }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Gemini API request failed");
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "Please try again.";

    return Response.json({ reply });

  } catch (error) {
    return Response.json(
      { error: error.message || "AI connection failed" },
      { status: 500 }
    );
  }
};

export const config = {
  path: "/api/chat"
};
