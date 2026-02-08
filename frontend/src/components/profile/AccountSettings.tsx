import { Lock, Trash2 } from 'lucide-react';

interface AccountSettingsProps {
  onChangePassword?: () => void;
  onDeleteAccount?: () => void;
}

export function AccountSettings({ onChangePassword, onDeleteAccount }: AccountSettingsProps) {
  return (
    <div className="index-card p-6">
      <h3 className="font-serif text-lg text-ink-black mb-4">Account Settings</h3>

      <div className="flex items-center justify-between py-3 border-b border-pencil-gray/10">
        <div className="flex items-center gap-3">
          <Lock className="w-5 h-5 text-pencil-gray" />
          <span className="text-ink-black">Change Password</span>
        </div>
        <button onClick={onChangePassword} className="text-blueprint-navy hover:underline">
          Change
        </button>
      </div>

      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <Trash2 className="w-5 h-5 text-stamp-red" />
          <div>
            <p className="text-ink-black">Delete Account</p>
            <p className="text-xs text-pencil-gray">This action cannot be undone</p>
          </div>
        </div>
        <button onClick={onDeleteAccount} className="text-stamp-red hover:text-red-700">
          Delete
        </button>
      </div>
    </div>
  );
}
