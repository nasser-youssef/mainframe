import Navbar from './components/Navbar';
import VideoBackground from './components/VideoBackground';
import Hero from './components/Hero';

export default function App() {
  return (
    <div className="relative min-h-screen bg-black">
      <VideoBackground />
      <Navbar />
      <Hero />
    </div>
  );
}
