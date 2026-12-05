import express, {
    type Request,
    type Response,
    type NextFunction,
} from "express";

import { initializeDatabase } from "./config/database.ts";

import usersRouter from "./routes/users.routes.ts";
import eventsRouter from "./routes/events.routes.ts";
import participationRouter from "./routes/participation.routes.ts";

const app = express();

// Middleware
app.use(express.json());

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
});

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "UniCon Events API",
        status: "running",
    });
});

// API routes
app.use("/api/users", usersRouter);
app.use("/api/events", eventsRouter);
app.use("/api/events", participationRouter);

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        message: "Route not found",
        method: req.method,
        path: req.originalUrl,
    });
});

// Global error handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
    console.error(error);

    if (error.errorNum >= 20000 && error.errorNum <= 20999) {
        res.status(400).json({
            message: error.message.split("\n")[0].replace(/^ORA-\d+:\s*/, ""),
        });
        return;
    }

    res.status(500).json({
        message: "Internal server error",
    });
});

// Start server
async function start() {
    console.log("Starting application...");

    await initializeDatabase();

    const port = Number(process.env.PORT || 3000);

    app.listen(port, "127.0.0.1", () => {
        console.log(`Server running on http://127.0.0.1:${port}`);
    }).on("error", (error) => {
        console.error("HTTP server error:", error);
        process.exit(1);
    });
}

start().catch((error) => {
    console.error("Startup error:", error);
    process.exit(1);
});
