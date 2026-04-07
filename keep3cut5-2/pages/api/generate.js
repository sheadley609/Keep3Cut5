import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function parseNames(text) {
  const attempts = [
    () => JSON.parse(text.trim()),
    () => JSON.parse(text.replace(/```[\w]*\n?/g, "").replace(/```/g, "").trim()),
    () => { const m = text.match(/\[[\s\S]*?\]/); if (m) return JSON.parse(m[0]); throw new Error(); },
    () => {
      const lines = text.split("\n")
        .map(l => l.replace(/^[\s\d\.\-\*\•"']+/, "").replace(/["']/g, "").trim())
        .filter(l => l.length > 2 && l.length < 60);
      if (lines.length >= 6) return lines.slice(0, 8);
      throw new Error();
    }
  ];
  for (const attempt of attempts) {
    try {
      const arr = attempt();
      if (Array.isArray(arr) && arr.length >= 6) return arr.map(String).slice(0, 8);
    } catch {}
  }
  throw new Error("Could not parse names from response");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      system: `You are a sports expert for a Keep 3 Cut 5 game. Reply with ONLY a JSON array of exactly 8 player names. No other text. Example: ["Name One","Name Two","Name Three","Name Four","Name Five","Name Six","Name Seven","Name Eight"]. Every name must be a legitimate top-tier pick — no filler. Every cut should feel painful.`,
      messages: [{ role: "user", content: prompt }]
    });
    const text = message.content.map(b => b.text || "").join("").trim();
    const names = parseNames(text);
    res.status(200).json({ names });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Failed to generate list" });
  }
}
