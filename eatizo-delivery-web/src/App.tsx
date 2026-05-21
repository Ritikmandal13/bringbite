import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Benefits from './components/Benefits';
import HowItWorks from './components/HowItWorks';
import Stats from './components/Stats';
import Requirements from './components/Requirements';
import DownloadCTA from './components/DownloadCTA';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Benefits />
      <HowItWorks />
      <Stats />
      <Requirements />
      <DownloadCTA />
      <Footer />
    </div>
  );
}

export default App;
