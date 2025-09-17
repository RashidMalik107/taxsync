import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ✅ Environment validation
const requiredEnv = [
  "DB_HOST", "DB_USER", "DB_NAME",
  "FBR_POST_API", "FBR_SECURITY_TOKEN", "FBR_VALIDATE_API", "PORT"
];
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`❌ Missing env variable: ${key}`);
    process.exit(1);
  }
}

// ✅ MySQL connection
let db;
try {
  db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: '',
    database: process.env.DB_NAME,
  });
  console.log("✅ Connected to MySQL");
} catch (err) {
  console.error("❌ DB Connection Error:", err.message);
  process.exit(1);
}

// ✅ Scenario definitions
const validScenarios = {
  SN001: { saleType: "Goods at standard rate (default)", buyerType: "Registered" },
  SN002: { saleType: "Goods at standard rate (default)", buyerType: "Unregistered" },
  SN008: { saleType: "3rd Schedule Goods", buyerType: "Registered" },
  SN026: { saleType: "Goods at standard rate (default)", buyerType: "Consumer" },
  SN027: { saleType: "3rd Schedule Goods", buyerType: "Consumer" },
  SN028: { saleType: "Goods at Reduced Rate", buyerType: "Consumer" },
};

// ✅ Health check
app.get("/", (req, res) => {
  res.send("🚀 FBR DI API Backend is running...");
});

// ✅ Invoice submission
app.post("/api/invoice", async (req, res) => {
  const invoiceData = req.body;
  const scenarioConfig = validScenarios[invoiceData.scenarioId];

  if (!scenarioConfig) {
    return res.status(400).json({
      error: "Invalid scenarioId",
      allowedScenarios: Object.keys(validScenarios),
    });
  }

  const actualSaleType = invoiceData.items?.[0]?.saleType;
  const actualBuyerType = invoiceData.buyerRegistrationType;

  if (actualSaleType !== scenarioConfig.saleType) {
    return res.status(400).json({
      error: "Sale type mismatch",
      expected: scenarioConfig.saleType,
      received: actualSaleType,
    });
  }

  if (actualBuyerType !== scenarioConfig.buyerType) {
    return res.status(400).json({
      error: "Buyer type mismatch",
      expected: scenarioConfig.buyerType,
      received: actualBuyerType,
    });
  }

  // ✅ Numeric field validation
  const numericFields = [
    "quantity", "totalValues", "valueSalesExcludingST",
    "fixedNotifiedValueOrRetailPrice", "salesTaxApplicable",
    "salesTaxWithheldAtSource", "extraTax", "furtherTax",
    "fedPayable", "discount"
  ];

  for (const [index, item] of invoiceData.items.entries()) {
    for (const field of numericFields) {
      const value = item[field];
      if (typeof value !== "number" || value < 0 || isNaN(value)) {
        return res.status(400).json({
          error: `Invalid numeric value for '${field}' in item ${index + 1}`,
          value,
        });
      }
    }
  }

  // ✅ Submit to FBR
  try {
    const response = await axios.post(process.env.FBR_POST_API, invoiceData, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.FBR_SECURITY_TOKEN}`,
      },
      timeout: 30000,
    });

    await db.execute(
      "INSERT INTO invoices (invoiceData, fbrResponse) VALUES (?, ?)",
      [JSON.stringify(invoiceData), JSON.stringify(response.data)]
    );

    res.json({ status: "success", fbrResponse: response.data });
  } catch (err) {
    await db.execute(
      "INSERT INTO invoices (invoiceData, fbrResponse) VALUES (?, ?)",
      [JSON.stringify(invoiceData), JSON.stringify({
        error: err.message,
        details: err.response?.data,
        statusCode: err.response?.status,
      })]
    );

    res.status(err.response?.status || 500).json({
      error: err.message,
      details: err.response?.data,
    });
  }
});

// ✅ Invoice validation-only
app.post("/api/invoice/validate", async (req, res) => {
  try {
    const response = await axios.post(process.env.FBR_VALIDATE_API, req.body, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.FBR_SECURITY_TOKEN}`,
      },
      timeout: 30000,
    });
    res.json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({
      error: err.message,
      details: err.response?.data,
    });
  }
});

// ✅ Fetch all invoices
app.get("/api/invoices", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM invoices ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Start server
app.listen(process.env.PORT, () => {
  console.log(`✅ Server running at http://localhost:${process.env.PORT}`);
});
