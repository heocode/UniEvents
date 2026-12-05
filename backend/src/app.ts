import express from "express";
import { initializeDatabase } from "./config/database.ts";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "UniCon Events API" });
});

async function start() {
    try {
        await initializeDatabase();

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

start();
