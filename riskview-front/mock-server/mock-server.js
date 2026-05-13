const jsonServer = require("json-server");
const path = require("path");
const fs = require("fs");

// Create a server
const server = jsonServer.create();
const middlewares = jsonServer.defaults();

// Apply middlewares
server.use(middlewares);

// Custom endpoint for /api/risk-return-table
server.get("/api/risk-return", (req, res) => {
  const { reference_date, time_horizon } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Validate `time_horizon` parameter
  let horizon = 10; // Default value
  if (time_horizon !== undefined) {
    const parsedHorizon = parseInt(time_horizon, 10);
    if (isNaN(parsedHorizon) || parsedHorizon < 1 || parsedHorizon > 10) {
      return res.status(400).json({
        error: "`time_horizon` must be an integer between 1 and 10",
      });
    }
    horizon = parsedHorizon;
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": `risk-return-${horizon}y-2024Q2.json`,
    "2023-12-31": `risk-return-${horizon}y-2024Q2.json`,
    "2024-03-31": `risk-return-${horizon}y-2024Q2.json`,
    "2024-06-30": `risk-return-${horizon}y-2024Q2.json`,
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, "./", fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  const data = fs.readFileSync(filePath, "utf-8");
  return res.json(JSON.parse(data));
});

// Custom endpoint for /api/fixed-income-return
server.get("/api/fixed-income-return", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": "fixed-income-2023Q3.json",
    "2023-12-31": "fixed-income-2023Q4.json",
    "2024-03-31": "fixed-income-2024Q1.json",
    "2024-06-30": "fixed-income-2024Q2.json",
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return res.status(500).json({ error: "Error reading the file" });
  }
});

// Custom endpoint for /api/non-core-equity-return
server.get("/api/non-core-equity-return", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": "fixed-income-2023Q3.json", //For now using the fixed income mock data
    "2023-12-31": "fixed-income-2023Q4.json",
    "2024-03-31": "fixed-income-2024Q1.json",
    "2024-06-30": "fixed-income-2024Q2.json",
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return res.status(500).json({ error: "Error reading the file" });
  }
});

// Custom endpoint for /api/risk-return-table-all
server.get("/api/risk-return-table-all", (req, res) => {
  const fileNames = [
    "risk-return-10y-2023Q3.json",
    "risk-return-10y-2023Q4.json",
    "risk-return-10y-2024Q1.json",
    "risk-return-10y-2024Q2.json",
  ];

  const allData = fileNames.reduce((acc, fileName) => {
    const filePath = path.join(__dirname, fileName);
    console.log(`Checking file: ${filePath}`);

    if (fs.existsSync(filePath)) {
      try {
        const data = fs.readFileSync(filePath, "utf-8");
        acc.push(JSON.parse(data));
      } catch (error) {
        console.error(`Error parsing file ${fileName}:`, error);
        acc.push({ error: `Invalid JSON in file: ${fileName}` });
      }
    } else {
      console.error(`File not found: ${fileName}`);
      acc.push({ error: `File not found: ${fileName}` });
    }

    return acc;
  }, []);

  res.json(allData);
});

// Custom endpoint for /api/reference-dates
server.get("/api/reference-dates", (req, res) => {
  const { page } = req.query;

  // Validate if the page parameter is provided
  if (!page) {
    return res.status(400).json({ error: "Missing page parameter" });
  }

  // Define valid pages and their corresponding dates
  const validPages = {
    "risk-return": ["2023-09-30", "2023-12-31", "2024-03-31", "2024-06-30"],
    "core-equity": ["2023-09-30", "2023-12-31", "2024-03-31", "2024-06-30"],
    "non-core-equity": ["2023-09-30", "2023-12-31", "2024-03-31", "2024-06-30"],
    "fixed-income": ["2023-09-30", "2023-12-31", "2024-03-31", "2024-06-30"],
    "scenario-explorer": [
      "2023-09-30",
      "2023-12-31",
      "2024-03-31",
      "2024-06-30",
    ],
  };

  // Check if the provided page is valid
  if (!validPages[page]) {
    return res.status(400).json({
      error: `Invalid page parameter. Must be one of: ${Object.keys(validPages).join(", ")}`,
    });
  }

  // Return the corresponding dates
  res.json(validPages[page]);
});

server.get("/api/explanatory-text", (req, res) => {
  const { reference_date } = req.query;

  // Validate if the page parameter is provided
  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Define valid pages and their corresponding dates
  const validPages = {
    "2024-06-30": "it is going good",
    "2024-03-31": "it is not going good",
    "2023-12-31": "conditions are good",
    "2023-09-30": "conditions are terrible",
  };

  // Check if the provided page is valid
  if (!validPages[reference_date]) {
    return res.status(400).json({
      error: `Invalid page parameter. Must be one of: ${Object.keys(validPages).join(", ")}`,
    });
  }

  // Return the corresponding dates
  res.json(validPages[reference_date]);
});

// Start the server
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Mock server is running at http://localhost:${PORT}`);
});

server.get("/api/core-equity-return", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": "fixed-income-2023Q3.json",
    "2023-12-31": "fixed-income-2023Q4.json",
    "2024-03-31": "fixed-income-2024Q1.json",
    "2024-06-30": "fixed-income-2024Q2.json",
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return res.status(500).json({ error: "Error reading the file" });
  }
});

// Custom endpoint /api/core-equity-value-evolution
server.get("/api/core-equity-value-evolution", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": `core-equity-value-evolution-2024Q2.json`,
    "2023-12-31": `core-equity-value-evolution-2024Q2.json`,
    "2024-03-31": `core-equity-value-evolution-2024Q2.json`,
    "2024-06-30": `core-equity-value-evolution-2024Q2.json`,
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, "./", fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  const data = fs.readFileSync(filePath, "utf-8");
  return res.json(JSON.parse(data));
});

// Custom endpoint for /api/non-core-equity-value-evolution
server.get("/api/non-core-equity-value-evolution", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": "non-core-equity-value-evolution-2024Q2.json", //For now using the 2024Q2 mock data
    "2023-12-31": "non-core-equity-value-evolution-2024Q2.json",
    "2024-03-31": "non-core-equity-value-evolution-2024Q2.json",
    "2024-06-30": "non-core-equity-value-evolution-2024Q2.json",
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return res.status(500).json({ error: "Error reading the file" });
  }
});

// Custom endpoint for /api/fixed-income-value-evolution
server.get("/api/fixed-income-value-evolution", (req, res) => {
  const { reference_date } = req.query;

  if (!reference_date) {
    return res.status(400).json({ error: "Missing reference_date parameter" });
  }

  // Map reference_date to the corresponding file name
  const fileMap = {
    "2023-09-30": "fixed-income-value-evolution-2024Q2.json", //For now using the 2024Q2 mock data
    "2023-12-31": "fixed-income-value-evolution-2024Q2.json",
    "2024-03-31": "fixed-income-value-evolution-2024Q2.json",
    "2024-06-30": "fixed-income-value-evolution-2024Q2.json",
  };

  const fileName = fileMap[reference_date];

  if (!fileName) {
    return res
      .status(404)
      .json({ error: `No data found for reference_date: ${reference_date}` });
  }

  // Serve the data from the corresponding JSON file
  const filePath = path.join(__dirname, fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res
      .status(404)
      .json({ error: "File not found for the given reference_date" });
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    return res.status(500).json({ error: "Error reading the file" });
  }
});

const equityDataPath = path.join(__dirname, "default-equity-parameters.json");
const fixedIncomeDataPath = path.join(
  __dirname,
  "default-fixed-income-parameters.json"
);

let equityData;
let fixedIncomeData;

try {
  equityData = JSON.parse(fs.readFileSync(equityDataPath, "utf8"));
  fixedIncomeData = JSON.parse(fs.readFileSync(fixedIncomeDataPath, "utf8"));
  console.log("Default data loaded successfully.");
} catch (error) {
  console.error("Error reading default data files:", error);
}

// Custom endpoint for /api/equity-parameters
server.get("/api/equity-parameters", (req, res) => {
  const { reference_date, region } = req.query;

  if (!reference_date || !region) {
    return res
      .status(400)
      .json({ error: "Missing reference_date or region parameter" });
  }

  const regionData = equityData[reference_date][region];
  if (!regionData) {
    return res
      .status(404)
      .json({ error: `No equity data found for region: ${region}` });
  }

  return res.json(regionData);
});

// Custom endpoint for /api/fixed-income-parameters
server.get("/api/fixed-income-parameters", (req, res) => {
  const { reference_date, region } = req.query;

  if (!reference_date || !region) {
    return res
      .status(400)
      .json({ error: "Missing reference_date or region parameter" });
  }

  const regionData = fixedIncomeData[reference_date][region];
  if (!regionData) {
    return res
      .status(404)
      .json({ error: `No fixed income data found for region: ${region}` });
  }

  return res.json(regionData);
});

const coreEquityTablePath = path.join(__dirname, "core-equity-table.json");
let coreEquityTable = {};
try {
  coreEquityTable = JSON.parse(fs.readFileSync(coreEquityTablePath, "utf8"));
  console.log("Dummy equity table loaded successfully.");
} catch (error) {
  console.error("Error loading dummy equity table:", error);
}

// Custom endpoint for /api/calculate-equity-table
server.post("/api/calculate-equity-table", (req, res) => {
  return res.json(coreEquityTable);
});

const riskReturnTablePath = path.join(__dirname, "risk-return-table.json");
let riskReturnTable = {};
try {
  riskReturnTable = JSON.parse(fs.readFileSync(riskReturnTablePath, "utf8"));
  console.log("Dummy equity table loaded successfully.");
} catch (error) {
  console.error("Error loading dummy equity table:", error);
}

server.post("/api/calculate-fixed-income-table", (req, res) => {
  return res.json(riskReturnTable);
});
