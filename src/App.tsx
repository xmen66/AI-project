import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Generate } from './pages/Generate';
import { TextToImage } from './pages/TextToImage';
import { TextToVideo } from './pages/TextToVideo';
import { Animation } from './pages/Animation';
import { Upscale } from './pages/Upscale';
import { History } from './pages/History';
import { Pricing } from './pages/Pricing';
import { AiChat } from './pages/AiChat';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/text-to-image" element={<TextToImage />} />
            <Route path="/text-to-video" element={<TextToVideo />} />
            <Route path="/animation" element={<Animation />} />
            <Route path="/upscale" element={<Upscale />} />
            <Route path="/history" element={<History />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/chat" element={<AiChat />} />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}
