// App.js
import React from 'react';
import QRCodeGenerator from './components/QRCodeGenerator';
// import './App.css'; // Your main stylesheet

function App() {
  return (
    <div className="App">
      {/* Render the QR Code Generator component */}
      <QRCodeGenerator />
    </div>
  );
}

export default App;