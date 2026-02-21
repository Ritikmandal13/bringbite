import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import RestaurantPlatform from './RestaurantPlatform';
import RestaurantAuthView from './RestaurantAuthView';
import RestaurantRegistrationView from './RestaurantRegistrationView';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="/auth" element={<RestaurantAuthView />} />
          <Route path="/register" element={<RestaurantRegistrationView />} />
          <Route path="/*" element={<RestaurantPlatform />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
