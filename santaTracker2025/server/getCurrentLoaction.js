import path from 'path';
import fs from 'fs';

const filePath = path.join('server', 'files', 'route_santa.json');

export default function getCurrentLocation(currentTime) {
    try {
        const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

        // Convert currentTime to number
        const now = typeof currentTime === "number" ? currentTime : Number(currentTime);

        for (const block of data) {
            if (block.start <= currentTime 
                && block.end >= currentTime
            ) {
                return block;
            }
        }

        return false;

    } catch (error) {
        console.error("Error fetching current location:", error);
        return false;
    }
};
