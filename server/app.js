import { fileURLToPath } from "node:url";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import storyRoutes from "./routes/story.routes.js";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/story", storyRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Unknown endpoint" }));
app.get("/check", (req, res) => res.send("Yes you are working"));

const dist = fileURLToPath(new URL("../client/dist/", import.meta.url));
app.use(express.static(dist));
app.get(["/", "/bookmark", "/story/:id"], (req, res) => {
    res.sendFile("index.html", { root: dist }, err => {
        if (!err) return;
        if (err.status === 404) return res.status(503).send("Build the client with npm run build.");
        res.sendStatus(500);
    });
});

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
    if (err.type === "entity.parse.failed" || err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ error: "Invalid request" });
    }
    res.status(500).json({ error: "Internal server error" });
});

export default app;
