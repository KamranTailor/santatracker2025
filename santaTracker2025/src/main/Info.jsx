import React from 'react';
import Header from '../comp/Header';
import './Info.css'; // We'll create this CSS file

const Info = () => {
  return (
    <div className="info-container">
      <Header />

      <h1 className="info-title">Santa Tracker Info</h1>

      {/* Description Section */}
      <section className="info-section">
        <h2 className="section-title">About the Tracker</h2>
        <p className="section-text">
          The Santa Tracker predicts Santa's location on Christmas Eve in real time! 
          It uses advanced algorithms to estimate his journey, taking into account timezone differences 
          and holiday patterns. You can check his location live on the tracker map.
        </p>
      </section>

      {/* Features Section */}
      <section className="info-section">
        <h2 className="section-title">Features</h2>
        <ul className="feature-list">
          <li>Real-time Santa location updates</li>
          <li>Interactive map visualization</li>
          <li>Countdown to Santa's arrival in your area</li>
          <li>Historical route data from previous years</li>
        </ul>
      </section>

      {/* Code Snippet Section */}
      <section className="info-section">
        <h2 className="section-title">How it Works (Code Example)</h2>
        <div className="code-snippet">
          <pre>
            <code>
{`// Fetch Santa's current location
fetch('https://api.rainbowlogic.com/santa')
  .then(res => res.json())
  .then(data => {
    console.log('Santa is at:', data.location);
  })
  .catch(err => console.error(err));`}
            </code>
          </pre>
        </div>
      </section>

      {/* Footer / Note */}
      <section className="info-footer">
        <p>
          Note: This tracker is purely for fun and holiday excitement. Enjoy watching Santa's journey!
        </p>
      </section>
    </div>
  );
}

export default Info;
