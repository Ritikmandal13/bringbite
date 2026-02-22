import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import RestaurantLayout from './layouts/RestaurantLayout';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="/" element={<RegisterPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth" element={<LoginPage />} />
          <Route path="/manage/*" element={<RestaurantLayout />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
