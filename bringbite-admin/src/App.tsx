import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminPlatform from './AdminPlatform';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/*" element={<AdminPlatform />} />
      </Routes>
    </Router>
  );
}

export default App;
