import { lazy, Suspense, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StudioProvider } from './context/StudioContext';
import { Navbar } from './components/Navbar';
import { CursorBlur } from './components/CursorBlur';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const TextToVideoPage = lazy(() =>
  import('./pages/TextToVideoPage').then((m) => ({ default: m.TextToVideoPage }))
);
const TextToPhotoPage = lazy(() =>
  import('./pages/TextToPhotoPage').then((m) => ({ default: m.TextToPhotoPage }))
);
const PhotoToVideoPage = lazy(() =>
  import('./pages/PhotoToVideoPage').then((m) => ({ default: m.PhotoToVideoPage }))
);
const CloneVoicesPage = lazy(() =>
  import('./pages/CloneVoicesPage').then((m) => ({ default: m.CloneVoicesPage }))
);
const TextToSpeechPage = lazy(() =>
  import('./pages/TextToSpeechPage').then((m) => ({ default: m.TextToSpeechPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const CreditsPage = lazy(() =>
  import('./pages/CreditsPage').then((m) => ({ default: m.CreditsPage }))
);

const ROUTE_ORDER = [
  '/',
  '/home',
  '/text-to-video',
  '/text-to-photo',
  '/photo-to-video',
  '/clone-voices',
  '/text-to-speech',
  '/credits',
  '/login',
  '/signup',
];

function AnimatedRoutes() {
  const location = useLocation();
  const prevIndexRef = useRef(ROUTE_ORDER.indexOf(location.pathname));
  const currentIndex = ROUTE_ORDER.indexOf(location.pathname);

  const directionClass =
    currentIndex >= prevIndexRef.current ? 'slide-from-right' : 'slide-from-left';

  useEffect(() => {
    prevIndexRef.current = currentIndex;
    window.scrollTo(0, 0);
  }, [location.pathname, currentIndex]);

  return (
    <div key={location.pathname} className={directionClass}>
      <Suspense fallback={<div className="min-h-screen bg-[#070709]" />}>
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/text-to-video" element={<TextToVideoPage />} />
          <Route path="/text-to-photo" element={<TextToPhotoPage />} />
          <Route path="/photo-to-video" element={<PhotoToVideoPage />} />
          <Route path="/clone-voices" element={<CloneVoicesPage />} />
          <Route path="/text-to-speech" element={<TextToSpeechPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <StudioProvider>
        <BrowserRouter>
          <CursorBlur />
          <Navbar />
          <AnimatedRoutes />
        </BrowserRouter>
      </StudioProvider>
    </AuthProvider>
  );
}

export default App;
