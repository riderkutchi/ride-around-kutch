
import React from 'react';
import ReactDOM from 'react-dom/client';

function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#101c20',
      color: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif',
      textAlign: 'center',
      padding: '20px'
    }}>
      <h1 style={{fontSize: '42px'}}>
        Ride Around Kutch
      </h1>

      <p style={{fontSize: '18px', color: '#c5d1d3'}}>
        Discover the Beauty of Kutch, Gujarat
      </p>

      <h2>Explore Kutch</h2>

      <p>
        White Rann | Mandvi Beach | Kala Dungar | Dholavira
      </p>

      <button style={{
        background: '#d6a343',
        color: '#101c20',
        border: 'none',
        padding: '14px 28px',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer'
      }}>
        Explore Now
      </button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
