import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import RestaurantPlatform from './RestaurantPlatform';
import RestaurantAuthView from './RestaurantAuthView';
import RestaurantRegistrationView from './RestaurantRegistrationView';
import { UserProvider } from './context/UserContext';

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<RestaurantAuthView />} />
          <Route path="/register" element={<RestaurantRegistrationView />} />
          <Route path="/*" element={<RestaurantPlatform />} />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;
