import express from "express";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Generate password using Python's secrets module
  app.post("/api/generate-password", (req, res) => {
    const {
      length = 16,
      useUpper = true,
      useLower = true,
      useDigits = true,
      useSymbols = true,
      excludeAmbiguous = false,
    } = req.body;

    const pyScript = `
from password_generator import PasswordEngine
import json

pwd, err, pool_size = PasswordEngine.generate_password(
    length=${length},
    use_upper=${useUpper ? "True" : "False"},
    use_lower=${useLower ? "True" : "False"},
    use_digits=${useDigits ? "True" : "False"},
    use_symbols=${useSymbols ? "True" : "False"},
    exclude_ambiguous=${excludeAmbiguous ? "True" : "False"}
)

if err:
    print(json.dumps({"error": err}))
else:
    rating, color, pct, entropy = PasswordEngine.evaluate_strength(pwd, pool_size)
    print(json.dumps({
        "password": pwd,
        "poolSize": pool_size,
        "entropy": entropy,
        "rating": rating,
        "color": color,
        "pct": pct
    }))
`;

    exec(`python3 -c '${pyScript.replace(/'/g, "'\\''")}'`, (error, stdout, stderr) => {
      if (error) {
        console.error("Python exec error:", stderr || error.message);
        return res.status(500).json({ error: "Failed to execute Python password engine." });
      }
      try {
        const result = JSON.parse(stdout.trim());
        return res.json(result);
      } catch (e) {
        return res.status(500).json({ error: "Invalid response from Python engine." });
      }
    });
  });

  // API Route: Run unit tests on Python codebase
  app.get("/api/run-tests", (req, res) => {
    exec("python3 test_password_generator.py", (error, stdout, stderr) => {
      const output = (stdout + "\n" + stderr).trim();
      res.json({
        success: !error,
        exitCode: error ? error.code : 0,
        output,
      });
    });
  });

  // API Route: Get complete Python code for code inspector
  app.get("/api/get-python-code", (req, res) => {
    try {
      const codePath = path.join(process.cwd(), "password_generator.py");
      const code = fs.readFileSync(codePath, "utf-8");
      res.json({ fileName: "password_generator.py", code });
    } catch (err) {
      res.status(500).json({ error: "Could not read Python source file." });
    }
  });

  // API Route: Download Python file directly
  app.get("/api/download-python-file", (req, res) => {
    const codePath = path.join(process.cwd(), "password_generator.py");
    res.download(codePath, "password_generator.py");
  });

  // Vite middleware in development vs static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Password Generator App running on http://localhost:${PORT}`);
  });
}

startServer();
