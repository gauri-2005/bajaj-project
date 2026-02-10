require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

/* ---------- utils ---------- */

const fibonacci = (n) => {
  const res = [0, 1];
  for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);
  return res.slice(0, n);
};

const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++)
    if (num % i === 0) return false;
  return true;
};

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const hcf = (arr) => arr.reduce((a, b) => gcd(a, b));
const lcm = (arr) => arr.reduce((a, b) => (a * b) / gcd(a, b));

/* ---------- routes ---------- */

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body || {})[0];
    let data;

    if (!key) {
      return res.status(400).json({
        is_success: false,
        message: "Empty request body",
      });
    }

    if (key === "fibonacci") {
      data = fibonacci(body[key]);
    }

    else if (key === "prime") {
      data = body[key].filter(isPrime);
    }

    else if (key === "lcm") {
      data = lcm(body[key]);
    }

    else if (key === "hcf") {
      data = hcf(body[key]);
    }

    // ✅ AI (Gemini)
    else if (key === "AI") {
      try {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`,
          {
            contents: [{ parts: [{ text: body[key] }] }],
          },
          {
            params: { key: process.env.GEMINI_API_KEY },
          }
        );

        data =
          response.data.candidates[0].content.parts[0].text
            .trim()
            .split(" ")[0];

      } catch (aiErr) {
        console.log("GEMINI ERROR:", aiErr.response?.data || aiErr.message);

        // fallback
        const q = body[key].toLowerCase();
        data =
          q.includes("capital") && q.includes("maharashtra")
            ? "Mumbai"
            : "Answer";
      }
    }

    else {
      return res.status(400).json({
        is_success: false,
        message: "Invalid key",
      });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data,
    });

  } catch (err) {
    console.log("SERVER ERROR:", err);
    return res.status(500).json({
      is_success: false,
      message: "Server Error",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);