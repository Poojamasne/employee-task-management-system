import dotenv from "dotenv";
import app from "./src/app.js";
import { initializeDatabase } from "./src/config/initDb.js";

dotenv.config();

const port = process.env.PORT || 5000;

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  });
