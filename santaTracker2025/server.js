import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import { WebSocketServer } from "ws";
import fs from 'fs';
import cors from 'cors';

// Allow requests from your frontend

import getCurrentLocation from "./server/getCurrentLoaction.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3008;
let simulatedTime = 0;

app.use(cors({
    origin: ['https://santatracker.kamrantailor.com', 'http://localhost:5173'],
    methods: ['GET', 'POST'],
    credentials: true
}));

// Create HTTP server so WS can attach
const server = http.createServer(app);

// WebSocket server
const wss = new WebSocketServer({ server });

// Serve React build
//app.use(express.static(path.join(__dirname, "dist")));

// Catch-all route for React Router
//app.all("*", (req, res) => {
//  res.sendFile(path.join(__dirname, "dist", "index.html"));
//});

import allLocationsRouter from './server/allLocations.js'
app.use('/locations', allLocationsRouter)
// WebSocket logic

wss.on("connection", (ws) => {
    const data = getCurrentLocation(simulatedTime);
    ws.send(JSON.stringify({ data, simulatedTime }));
});

// Your interval sender
function initialiseSender() {
    let currentcount = null;

    const startTimeUTC = Date.UTC(2025, 11, 24, 23, 2, 30);
    const nowUTC = Date.now(); // returns current time in ms (UTC)
    simulatedTime = startTimeUTC;

    const SPEED_MULTIPLIER = 1;   // 1× speed
    const TICK_INTERVAL = 1000;   // real ms

    setInterval(() => {
        simulatedTime += TICK_INTERVAL * SPEED_MULTIPLIER;

        const data = getCurrentLocation(simulatedTime);
        if (!data) return;

        // Only broadcast when location changes
        if (data.count !== undefined && data.count !== currentcount) {
            currentcount = data.count;

            wss.clients.forEach(client => {
                if (client.readyState === 1) {
                    client.send(JSON.stringify({
                        data,
                        simulatedTime
                    }));
                }
            });
        }

    }, TICK_INTERVAL);
}




initialiseSender();

// Start server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
