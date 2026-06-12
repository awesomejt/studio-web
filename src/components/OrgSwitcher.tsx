import { useState } from 'react';
import { useOrg } from '../contexts/OrgContext';

export function OrgSwitcher() {
  const { org, setOrg } = useOrg();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(org);

  if (!editing) {
    return (
      <button
        onClick={() => { setDraft(org); setEditing(true); }}
        className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded px-2 py-1"
        title="Click to switch organization"
      >
        org: <span className="font-mono font-medium text-gray-700">{org}</span>
      </button>
    );
  }

  return (
    <form
      className="flex items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.trim()) setOrg(draft.trim());
        setEditing(false);
      }}
    >
      <input
        autoFocus
        className="text-xs font-mono border border-blue-400 rounded px-2 py-1 w-32"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => setEditing(false)}
      />
      <button type="submit" className="text-xs text-blue-600 hover:underline">ok</button>
    </form>
  );
}
