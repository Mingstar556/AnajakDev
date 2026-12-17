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
import { CookieConsent } from './components/CookieConsent';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const GenerateVideoPage = lazy(() =>
  import('./pages/GenerateVideoPage').then((m) => ({ default: m.GenerateVideoPage }))
);
const TextToPhotoPage = lazy(() =>
  import('./pages/TextToPhotoPage').then((m) => ({ default: m.TextToPhotoPage }))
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
  '/generate-video',
  '/text-to-photo',
  '/clone-voices',
  '/text-to-speech',
  '/credits',
  '/login',
  '/signup',
];

function AnimatedRoutes() {
  const location = useLocation();
  const prevIndexRef = useRef(ROUTE_ORDER.indexOf(location.pathname));
  const isFirstRenderRef = useRef(true);
  const currentIndex = ROUTE_ORDER.indexOf(location.pathname);

  const directionClass = isFirstRenderRef.current
    ? ''
    : currentIndex >= prevIndexRef.current
      ? 'slide-from-right'
      : 'slide-from-left';

  useEffect(() => {
    isFirstRenderRef.current = false;
    prevIndexRef.current = currentIndex;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, currentIndex]);

  return (
    <div key={location.pathname} className={directionClass}>
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#141519]" />}>
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/generate-video" element={<GenerateVideoPage />} />
          <Route path="/text-to-video" element={<Navigate to="/generate-video?mode=text" replace />} />
          <Route path="/photo-to-video" element={<Navigate to="/generate-video?mode=photo" replace />} />
          <Route path="/text-to-photo" element={<TextToPhotoPage />} />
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
          <Navbar />
          <AnimatedRoutes />
          <CookieConsent />
        </BrowserRouter>
      </StudioProvider>
    </AuthProvider>
  );
}

export default App;
