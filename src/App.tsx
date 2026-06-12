import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { OrgProvider, useOrg } from './contexts/OrgContext';
import { setOrgResolver } from './api/services';
import { Nav } from './components/Nav';
import { Dashboard } from './pages/Dashboard';
import { CourseList } from './pages/courses/CourseList';
import { PlaylistList } from './pages/playlists/PlaylistList';
import { VideoList } from './pages/videos/VideoList';
import { Settings } from './pages/Settings';

function AppInner() {
  const { org } = useOrg();
  // Keep the API client org resolver in sync with context.
  setOrgResolver(() => org);

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courses/*" element={<CourseList />} />
          <Route path="/playlists/*" element={<PlaylistList />} />
          <Route path="/videos/*" element={<VideoList />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <OrgProvider>
        <AppInner />
      </OrgProvider>
    </BrowserRouter>
  );
}
