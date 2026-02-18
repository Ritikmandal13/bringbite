import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DeliveryPlatform from './DeliveryPlatform';
import RiderAuthView from './RiderAuthView';
import RiderRegistrationView from './RiderRegistrationView';
import { UserProvider } from './context/UserContext';

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<RiderAuthView />} />
          <Route path="/register" element={<RiderRegistrationView />} />
          <Route path="/*" element={<DeliveryPlatform />} />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;
