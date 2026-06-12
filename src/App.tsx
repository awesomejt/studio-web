import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { OrgProvider, useOrg } from './contexts/OrgContext';
import { setOrgResolver } from './api/services';
import { Nav } from './components/Nav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Dashboard } from './pages/Dashboard';
import { CourseList } from './pages/courses/CourseList';
import { CourseDetail } from './pages/courses/CourseDetail';
import { LessonDetail } from './pages/courses/LessonDetail';
import { PlaylistList } from './pages/playlists/PlaylistList';
import { PlaylistDetail } from './pages/playlists/PlaylistDetail';
import { VideoList } from './pages/videos/VideoList';
import { VideoDetail } from './pages/videos/VideoDetail';
import { Settings } from './pages/Settings';

function AppInner() {
  const { org } = useOrg();
  setOrgResolver(() => org);

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/videos"
            element={
              <ErrorBoundary service="Videos">
                <VideoList />
              </ErrorBoundary>
            }
          />
          <Route
            path="/videos/:id"
            element={
              <ErrorBoundary service="Videos">
                <VideoDetail />
              </ErrorBoundary>
            }
          />
          <Route
            path="/playlists"
            element={
              <ErrorBoundary service="Playlists">
                <PlaylistList />
              </ErrorBoundary>
            }
          />
          <Route
            path="/playlists/:id"
            element={
              <ErrorBoundary service="Playlists">
                <PlaylistDetail />
              </ErrorBoundary>
            }
          />
          <Route
            path="/courses"
            element={
              <ErrorBoundary service="Courses">
                <CourseList />
              </ErrorBoundary>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <ErrorBoundary service="Courses">
                <CourseDetail />
              </ErrorBoundary>
            }
          />
          <Route
            path="/courses/:courseId/lessons/:lessonId"
            element={
              <ErrorBoundary service="Courses">
                <LessonDetail />
              </ErrorBoundary>
            }
          />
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
