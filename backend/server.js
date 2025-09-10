import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config(); // load .env file

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize OpenAI client only if API key exists
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.post("/recommend", async (req, res) => {
  const { userInput, products } = req.body;

  // ✅ fallback if no API key is set
//   if (!client) {
//     console.warn("⚠️ No OpenAI API key found, using fallback recommender");
//     const filtered = products.filter(
//       (p) =>
//         (userInput.toLowerCase().includes(p.category) ||
//           userInput.toLowerCase().includes(p.name.toLowerCase())) &&
//         (!userInput.includes("$") ||
//           p.price <= parseInt(userInput.replace(/[^0-9]/g, ""), 10))
//     );
//     return res.json({ recommendations: filtered });
//   }

// ✅ fallback if no API key is set
if (!client) {
  console.warn("⚠️ No OpenAI API key found, using fallback recommender");
  const filtered = products.filter((p) => {
    const inputLower = userInput.toLowerCase();

    const matchesCategory = inputLower.includes(p.category.toLowerCase());
    const matchesBrand = inputLower.includes(p.brand.toLowerCase());
    const matchesName = inputLower.includes(p.name.toLowerCase());

    let matchesPrice = true;
    if (/\d+/.test(userInput)) {
      const num = parseInt(userInput.replace(/[^0-9]/g, ""), 10);
      matchesPrice = p.price <= num;
    }

    return matchesCategory || matchesBrand || matchesName
      ? matchesPrice
      : false;
  });

  return res.json({ recommendations: filtered });
}

  try {
    const prompt = `
    You are a product recommender.
    User query: "${userInput}".
    Products: ${JSON.stringify(products)}.
    Suggest the best matching products and return only their IDs as a JSON array.
    Do NOT include any extra text or formatting.
    `;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    // Get raw AI output
    let raw = response.choices[0].message.content.trim();

    // Clean markdown fences if AI adds them
    const cleaned = raw.replace(/```json|```/g, "").trim();

    let ids;
    try {
      ids = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("❌ Failed to parse AI response:", raw);
      return res.status(500).json({ error: "Invalid AI response format" });
    }

    const filtered = products.filter((p) => ids.includes(p.id));
    res.json({ recommendations: filtered });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get recommendations" });
  }
});

app.listen(5000, () =>
  console.log("✅ Server running on http://localhost:5000")
);
