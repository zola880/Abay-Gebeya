// frontend/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';

function App() {
  return (
    <Routes>
      {/* Temporary redirect to a placeholder home route until we build Home.jsx */}
      <Route path="/" element={<div style={{ padding: '2rem', fontFamily: 'var(--font-serif)' }}>ABAY GEBEYA - Setup Complete!</div>} />
      
      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;