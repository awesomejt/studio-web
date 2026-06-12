import { NavLink } from 'react-router-dom';
import { useOrg } from '../contexts/OrgContext';
import { OrgSwitcher } from './OrgSwitcher';
import { ServiceStatusBadge } from './ServiceStatusBadge';

const SERVICE_BASE_URLS = {
  courses: import.meta.env.VITE_COURSES_API_URL ?? '/api/courses',
  playlists: import.meta.env.VITE_PLAYLISTS_API_URL ?? '/api/playlists',
  videos: import.meta.env.VITE_VIDEOS_API_URL ?? '/api/videos',
};

const NAV_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/courses', label: 'Courses', end: false },
  { to: '/playlists', label: 'Playlists', end: false },
  { to: '/videos', label: 'Videos', end: false },
  { to: '/settings', label: 'Settings', end: false },
];

export function Nav() {
  const { org } = useOrg();
  const getOrg = () => org;

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-0 flex items-center gap-6">
      <span className="font-semibold text-gray-800 py-3 mr-2">Creator Studio</span>

      <div className="flex items-center gap-1">
        {NAV_LINKS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `px-3 py-3 text-sm border-b-2 transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-700 font-medium'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-3">
          <ServiceStatusBadge label="courses" baseUrl={SERVICE_BASE_URLS.courses} getOrg={getOrg} />
          <ServiceStatusBadge label="playlists" baseUrl={SERVICE_BASE_URLS.playlists} getOrg={getOrg} />
          <ServiceStatusBadge label="videos" baseUrl={SERVICE_BASE_URLS.videos} getOrg={getOrg} />
        </div>
        <OrgSwitcher />
      </div>
    </nav>
  );
}
