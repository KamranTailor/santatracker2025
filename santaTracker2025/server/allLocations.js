import express from "express";
import path from 'path';
import fs from 'fs';

const router = express.Router();

const filePath = path.join('server', 'files', 'route_santa.json');

router.get("/", (req, res) => {
    try {
        const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
        const currentTime = Date.now();

        const destinations = data;

        res.json({ data });

    } catch (error) {
        console.error("Error fetching current location:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});


export default router;
