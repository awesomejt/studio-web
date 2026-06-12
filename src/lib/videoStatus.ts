export const VIDEO_STATUSES = [
  'planning', 'scripting', 'recording', 'editing',
  'publishing', 'captioning', 'published', 'archived',
] as const;

export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export const VIDEO_STATUS_COLORS: Record<VideoStatus, string> = {
  planning:   'bg-gray-100 text-gray-600',
  scripting:  'bg-yellow-100 text-yellow-700',
  recording:  'bg-orange-100 text-orange-700',
  editing:    'bg-blue-100 text-blue-700',
  publishing: 'bg-purple-100 text-purple-700',
  captioning: 'bg-indigo-100 text-indigo-700',
  published:  'bg-green-100 text-green-700',
  archived:   'bg-gray-100 text-gray-400',
};

export function videoStatusColor(status: string): string {
  return VIDEO_STATUS_COLORS[status as VideoStatus] ?? 'bg-gray-100 text-gray-600';
}
