import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Header from "../comp/Header";

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom icons
import tPin from "../assets/t-pin.png";
import pPin from "../assets/p-pin.png";
import santaMarker from "../assets/santa-marker-icon.png";
import sleign from "../assets/sleigh.png";

const treePin = L.icon({ iconUrl: tPin, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
const deliveredPin = L.icon({ iconUrl: pPin, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
const santaIcon = L.icon({ iconUrl: santaMarker, iconSize: [50, 50], iconAnchor: [25, 50], popupAnchor: [0, -30] });
const sleignIcon = L.icon({ iconUrl: sleign, iconSize: [50, 50], iconAnchor: [25, 50], popupAnchor: [0, -30] });

// Create a custom pane for Polyline
L.Map.addInitHook(function () {
    if (!this.getPane("linePane")) {
        const pane = this.createPane("linePane");
        pane.style.zIndex = 650;
    }
});

const AnimatedSleigh = ({ start, end, leaveTime, arriveTime }) => {
    const [position, setPosition] = useState(start);

    useEffect(() => {
        if (!start || !end) return;

        const totalTime = (new Date(arriveTime) - new Date(leaveTime)) / 1000; // seconds
        const steps = 100; // animation steps
        let currentStep = 0;

        const deltaLat = (end[0] - start[0]) / steps;
        const deltaLng = (end[1] - start[1]) / steps;

        const interval = setInterval(() => {
            currentStep++;
            if (currentStep > steps) {
                clearInterval(interval);
                setPosition(end);
                return;
            }
            setPosition([start[0] + deltaLat * currentStep, start[1] + deltaLng * currentStep]);
        }, (totalTime * 1000) / steps);

        return () => clearInterval(interval);
    }, [start, end, leaveTime, arriveTime]);

    return <Marker position={position} icon={sleignIcon} zIndexOffset={1000} />;
};


const MapView = () => {
    const [allLocations, setAllLocations] = useState([]);
    const [timeNow, setTimeNow] = useState(null);
    const [santaLat, setSantaLat] = useState(null);
    const [santaLon, setSantaLon] = useState(null);
    const [linePositions, setLinePositions] = useState([]);
    const [lineText, setLineText] = useState("");
    const [delivered, setDelivered] = useState(0);
    const [startMoving, setstartMoving] = useState(0);
    const [endMovement, setendMovement] = useState(0);

    const deliveredRef = useRef(0);
    const mapRef = useRef();

    // Keep the ref updated for smooth increments
    useEffect(() => {
        deliveredRef.current = delivered;
    }, [delivered]);

    // Fetch initial locations
    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const response = await fetch("/locations");
                const data = await response.json();
                setAllLocations(data.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchLocations();
    }, []);

    // WebSocket for real-time updates
    useEffect(() => {
        const socket = new WebSocket(`ws://${window.location.host}`);

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setTimeNow(data.simulatedTime);
            const mp = data.data;

            if (mp.status === "in_transit") {
                const start = [mp.from.location.lat, mp.from.location.lng];
                const end = [mp.to.location.lat, mp.to.location.lng];

                setLineText(`Travelling to ${mp.to.city}`);
                setSantaLat(null);
                setSantaLon(null);
                setLinePositions([start, end]);
                
                setDelivered(mp.from.presentsDelivered);
                setstartMoving(mp.start)
                setendMovement(mp.end)
                if (mapRef.current) mapRef.current.fitBounds([start, end], { padding: [50, 50] });

            } else if (mp.location) {
                const lat = mp.location.location.lat;
                const lng = mp.location.location.lng;
                setSantaLat(lat);
                setSantaLon(lng);
                setLinePositions([]);
                setLineText(`Delivering in ${mp.location.city}`);

                const startDelivered = deliveredRef.current;
                const endDelivered = mp.location.presentsDelivered;
                const totalTime = (mp.end - mp.start) / 1000; // seconds

                if (totalTime <= 0) {
                    setDelivered(endDelivered);
                    return;
                }

                let startTime = Date.now();
                const interval = setInterval(() => {
                    const elapsed = (Date.now() - startTime) / 1000;
                    const progress = Math.min(elapsed / totalTime, 1); // clamp 0-1
                    const newDelivered = startDelivered + (endDelivered - startDelivered) * progress;

                    setDelivered(newDelivered);

                    if (progress >= 1) clearInterval(interval);
                }, 100);
            }

        };

        socket.onopen = () => console.log("Connected to WebSocket server");
        socket.onclose = () => console.log("WebSocket disconnected");

        return () => socket.close();
    }, []);

    return (
        <>
            <Header />

            {/* Traveling info */}
            <div
                style={{
                    position: "absolute",
                    top: "9.5%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    zIndex: 1000,
                    background: "rgba(0, 0, 0, 0.7)",
                    backdropFilter: "blur(6px)",
                    padding: "8px 15px",
                    borderRadius: "25px",
                    boxShadow: "0 0 5px rgba(0,0,0,0.3)",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    maxWidth: "80%",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                }}
            >
                <span
                    style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: "red",
                        animation: "fadeFlash 3s infinite",
                        flexShrink: 0,
                    }}
                />
                {lineText}
                <style>{`
          @keyframes fadeFlash {
            0% { opacity: 0; }
            50% { opacity: 1; }
            100% { opacity: 0; }
          }
        `}</style>
            </div>

            {/* Presents delivered */}
            <div
                style={{
                    position: "absolute",
                    bottom: "25px",
                    left: "5%",
                    transform: "translateX(0%)",
                    zIndex: 1000,
                    background: "rgba(0, 0, 0, 0.6)",
                    backdropFilter: "blur(6px)",
                    padding: "10px 20px",
                    borderRadius: "30px",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
                    color: "#fff",
                    fontWeight: "bold",
                    fontSize: "16px",
                    fontFamily: "Arial, sans-serif",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    maxWidth: "300px",        // prevent overflow
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                }}
            >
                Presents Delivered: {Math.floor(delivered)}
            </div>

            <MapContainer
                center={[50, 0]}
                zoom={2.5}
                style={{ width: "100vw", height: "100vh" }}
                zoomControl={false}
                ref={mapRef}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                />

                <ZoomControl position="bottomright" />

                {/* Location markers */}
                {allLocations.map((loc) => {
                    if (!loc.location) return null;
                    const { lat, lng } = loc.location.location;
                    const icon = timeNow > loc.end ? deliveredPin : treePin;
                    return (
                        <Marker key={loc.count} position={[lat, lng]} icon={icon}>
                            <Popup>{loc.location.city}, {loc.location.region}</Popup>
                        </Marker>
                    );
                })}

                {/* Santa marker */}
                {santaLat != null && santaLon != null && (
                    <Marker position={[santaLat, santaLon]} icon={santaIcon} zIndexOffset={1000}>
                        <Popup>Santa is here 🎅</Popup>
                    </Marker>
                )}

                {/* Animated sleigh marker */}
                {linePositions.length === 2 && (
                    <AnimatedSleigh
                        start={linePositions[0]}
                        end={linePositions[1]}
                        leaveTime={startMoving}
                        arriveTime={endMovement}
                    />
                )}


                {/* Santa transit line */}
                <Polyline
                    positions={linePositions}
                    color="red"
                    weight={5}
                    opacity={1}
                    pane="linePane"
                />
            </MapContainer>
        </>
    );
};

export default MapView;
