import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default function formatFile() {
    const filePath = path.join(__dirname, 'route_santa_unformated.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // Sort by arrival time
    data.destinations.sort((a, b) => new Date(a.arrival) - new Date(b.arrival));

    const newData = [];
    let count = 0;

    for (let i = 0; i < data.destinations.length; i++) {
        const dest = data.destinations[i];

        const startTime = new Date(dest.arrival);
        startTime.setFullYear(2025);

        const endTime = new Date(dest.departure);
        endTime.setFullYear(2025);

        // At location
        newData.push({
            status: "at_location",
            count,
            start: startTime.getTime(),
            end: endTime.getTime(),
            location: { ...dest }
        });
        count++;

        // In transit
        const next = data.destinations[i + 1];
        if (!next) break;

        const transitStart = endTime; // leaving current location
        const transitEnd = new Date(next.arrival);
        transitEnd.setFullYear(2025);

        newData.push({
            status: "in_transit",
            count,
            start: transitStart.getTime(),
            end: transitEnd.getTime(),
            from: { ...dest },
            to: { ...next }
        });
        count++;
    }

    fs.writeFileSync(
        path.join(__dirname, 'route_santa.json'),
        JSON.stringify(newData, null, 2),
        'utf8'
    );
}

formatFile();
