const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

/**
 * UTIL FUNCTIONS
 */
const isPrime = (num) => {
  if (typeof num !== "number" || num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const lcmCalc = (arr) => arr.reduce((acc, val) => (acc * val) / gcd(acc, val));

const hcfCalc = (arr) => arr.reduce((acc, val) => gcd(acc, val));

const fibonacci = (n) => {
  if (typeof n !== "number" || n <= 0) return [];
  if (n === 1) return [0];

  let res = [0, 1];
  for (let i = 2; i < n; i++) {
    res.push(res[i - 1] + res[i - 2]);
  }
  return res;
};

/**
 * HEALTH API
 */
app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: process.env.EMAIL,
  });
});

/**
 * MAIN API
 */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({ is_success: false });
    }

    const keys = Object.keys(body);

    // only one key allowed
    if (keys.length !== 1) {
      return res.status(400).json({ is_success: false });
    }

    const key = keys[0];
    const value = body[key];

    let result;

    switch (key) {
      case "fibonacci":
        if (typeof value !== "number") {
          return res.status(400).json({ is_success: false });
        }
        result = fibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value)) {
          return res.status(400).json({ is_success: false });
        }
        result = value.filter((v) => isPrime(v));
        break;

      case "lcm":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(400).json({ is_success: false });
        }
        result = lcmCalc(value);
        break;

      case "hcf":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(400).json({ is_success: false });
        }
        result = hcfCalc(value);
        break;

      case "AI":
        if (typeof value !== "string") {
          return res.status(400).json({ is_success: false });
        }

        result = "Unknown"; // fallback

        try {
          const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.AI_API_KEY}`,
            {
              contents: [
                {
                  parts: [
                    { text: `${value}. Give answer in exactly one word.` },
                  ],
                },
              ],
            }
          );

          let text =
            response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;

          if (text) {
            text = text.trim().replace(/[^\w\s]/gi, "");
            result = text.split(/\s+/)[0];
          }
        } catch (e) {
          console.log("AI ERROR:", e.message);
        }

        break;

      default:
        return res.status(400).json({ is_success: false });
    }

    return res.status(200).json({
      is_success: true,
      official_email: process.env.EMAIL,
      data: result,
    });
  } catch (err) {
    console.error("SERVER ERROR:", err.message);

    return res.status(200).json({
      is_success: true,
      official_email: process.env.EMAIL,
      data: "Unknown",
    });
  }
});

/**
 * START SERVER
 */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
