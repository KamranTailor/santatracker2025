import './App.css'
import MapView from './main/Map'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Statistics from './main/Statistics';
import Info from './main/Info';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<MapView />} />
                <Route path="/statistics" element={<Statistics />} />
                <Route path="/info" element={<Info />} />
            </Routes>
        </Router>
    )
}

export default App
