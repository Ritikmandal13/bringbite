import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import DeliveryPlatform from './DeliveryPlatform';
import RiderAuthView from './features/auth/RiderAuthView';
import RiderRegistrationView from './features/auth/RiderRegistrationView';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="/auth" element={<RiderAuthView />} />
          <Route path="/register" element={<RiderRegistrationView />} />
          <Route path="/delivery/*" element={<DeliveryPlatform />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
