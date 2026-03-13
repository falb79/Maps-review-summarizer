import 'dotenv/config';
import express from "express";
import cors from "cors";
import fetch from "node-fetch";


const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post("/summarize", async (req, res) => {
  try {
    const promptText = req.body.text;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: promptText }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    // مهم جدًا نشوف لو فيه خطأ quota
    if (!response.ok) {
      console.error("Gemini Error:", data);
      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API error"
      });
    }

    const summary =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "ما قدرت أطلع زبدة واضحة 😅";

    res.json({ summary });

  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () =>
  console.log("🚀 Gemini server running on http://localhost:3000")
);
