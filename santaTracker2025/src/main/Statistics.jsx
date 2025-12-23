import React, { useEffect, useState, useMemo } from "react";
import Header from "../comp/Header";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";

const COLORS = ['#27ae60', '#c0392b', '#f39c12', '#2980b9', '#8e44ad', '#16a085'];
const TOTAL_PRESENTS = 7700000000; // total presents

// Format numbers to short form like 1M, 2B
const formatNumber = (num) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toString();
};

const Statistics = ({ allLocationsData }) => {
    const [allLocations, setAllLocations] = useState(null);

    // 11 PM Dec 24, 2025 UTC
    const [now] = useState(() => new Date().getTime()); // current UTC time in ms


    useEffect(() => {
        const fetchLocations = async () => {
            if (!allLocationsData) {
                try {
                    const res = await fetch("/locations");
                    const json = await res.json();
                    setAllLocations(json.data);
                } catch (err) {
                    console.error(err);
                }
            } else {
                setAllLocations(allLocationsData);
            }
        };
        fetchLocations();
    }, [allLocationsData]);

    // Clamp data to "now"
    const upToNow = useMemo(() => {
        if (!allLocations) return null;
        return allLocations
            .filter(e => e.start <= now)
            .map(e => ({ ...e, end: Math.min(e.end, now) }));
    }, [allLocations, now]);

    // 1️⃣ Presents Delivered Over Time
    const presentsOverTime = useMemo(() => {
        if (!upToNow) return null;

        const points = upToNow
            .filter(e => e.status === "at_location" && e.location?.presentsDelivered)
            .sort((a, b) => a.start - b.start);

        const MAX_POINTS = 50;
        const step = Math.max(1, Math.ceil(points.length / MAX_POINTS));

        const sampled = points.filter((_, idx) => idx % step === 0);

        return sampled.map(e => ({
            time: new Date(e.start).toISOString().substr(11, 8), // HH:MM:SS
            total: e.location.presentsDelivered, // already cumulative
        }));
    }, [upToNow]);



    // 2️⃣ Cities Visited Per Hour
    const citiesByHour = useMemo(() => {
        if (!upToNow) return null;
        const hours = Array(24).fill(0);
        upToNow.forEach(e => {
            if (e.status === "at_location") {
                const hour = new Date(e.start).getUTCHours();
                hours[hour]++;
            }
        });
        return hours.map((count, idx) => ({
            hour: `${idx}:00`,
            cities: count,
        }));
    }, [upToNow]);

    // 3️⃣ Delivering vs Travelling in minutes
    const deliveryVsTravel = useMemo(() => {
        if (!upToNow) return null;
        let delivering = 0;
        let travelling = 0;
        upToNow.forEach(e => {
            const durationMinutes = Math.max(0, e.end - e.start) / 60000; // ms → min
            if (e.status === "at_location") delivering += durationMinutes;
            if (e.status === "in_transit") travelling += durationMinutes;
        });
        return [
            { name: "Delivering", value: delivering },
            { name: "Travelling", value: travelling },
        ];
    }, [upToNow]);

    // 4️⃣ Presents Delivered vs Left
    const presentsDeliveredVsLeft = useMemo(() => {
        if (!upToNow || upToNow.length === 0) return [
            { name: "Delivered", value: 0 },
            { name: "Left", value: TOTAL_PRESENTS },
        ];

        // Find the last entry that actually has a location
        const lastWithLocation = [...upToNow].reverse().find(e => e.location);

        const delivered = lastWithLocation?.location?.presentsDelivered ?? 0;

        return [
            { name: "Delivered", value: delivered },
            { name: "Left", value: Math.max(TOTAL_PRESENTS - delivered, 0) },
        ];
    }, [upToNow]);


    if (!allLocations) {
        return (
            <div>
                <Header />
                <h1 style={{ marginTop: 60, textAlign: "center" }}>Loading Statistics…</h1>
            </div>
        );
    }

    const CardWrapper = ({ children }) => (
        <div style={{
            padding: 20,
            borderRadius: 12,
            background: "#f5f7fa",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            marginTop: 20
        }}>
            {children}
        </div>
    );

    return (
        <div style={{ margin: 5, padding: '20px' }}>
            <Header />
            <div style={{ maxWidth: 1000, margin: "40px auto" }}>
                {/* Presents Delivered Over Time */}
                <CardWrapper>
                    <h2>Presents Delivered Over Time</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={presentsOverTime}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="time" />
                            <YAxis tickFormatter={formatNumber} />
                            <Tooltip formatter={(value) => formatNumber(value)} />
                            <Legend />
                            <Line type="monotone" dataKey="total" stroke="#27ae60" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardWrapper>

                {/* Cities Visited Per Hour */}
                <CardWrapper>
                    <h2>Cities Visited Per Hour</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={citiesByHour}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="hour" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="cities" fill="#2980b9" />
                        </BarChart>
                    </ResponsiveContainer>
                </CardWrapper>

                {/* Delivering vs Travelling */}
                <CardWrapper>
                    <h2>Delivering vs Travelling</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={deliveryVsTravel}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={entry => `${entry.name}: ${entry.value.toFixed(1)} min`}
                            >
                                {deliveryVsTravel.map((entry, idx) => (
                                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={value => `${value.toFixed(1)} min`} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardWrapper>

                {/* Presents Delivered vs Left */}
                <CardWrapper>
                    <h2>Presents Delivered vs Left</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={presentsDeliveredVsLeft}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={entry => `${entry.name}: ${formatNumber(entry.value)}`}
                            >
                                {presentsDeliveredVsLeft.map((entry, idx) => (
                                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={value => formatNumber(value)} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardWrapper>
            </div>
        </div>
    );
};

export default Statistics;
