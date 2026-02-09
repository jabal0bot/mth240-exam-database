import { useState } from 'react';
import { X, AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  onConfirmDelete: () => Promise<void>;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  userName,
  userEmail,
  onConfirmDelete
}: DeleteAccountModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [deleteText, setDeleteText] = useState('');
  const [nameText, setNameText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleNextStep = () => {
    if (step === 1) {
      if (deleteText !== 'DELETE') {
        setError('Please type DELETE exactly as shown');
        return;
      }
      setError(null);
      setStep(2);
    } else if (step === 2) {
      if (nameText !== userName) {
        setError(`Please type your name "${userName}" exactly`);
        return;
      }
      setError(null);
      setStep(3);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onConfirmDelete();
      // Success - redirect happens in parent
    } catch (err: any) {
      setError(err.message || 'Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    if (isDeleting) return; // Prevent closing while deleting
    setStep(1);
    setDeleteText('');
    setNameText('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-paper-cream rounded-lg shadow-2xl border-2 border-stamp-red overflow-hidden">
        {/* Header */}
        <div className="bg-stamp-red/10 px-6 py-4 border-b-2 border-stamp-red">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-stamp-red" />
              <h2 className="font-condensed text-lg font-bold text-stamp-red uppercase tracking-wider">
                Delete Account
              </h2>
            </div>
            <button
              onClick={handleClose}
              disabled={isDeleting}
              className="p-1 hover:bg-stamp-red/20 rounded transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5 text-stamp-red" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-stamp-red/10 border border-stamp-red text-stamp-red px-4 py-3 rounded font-mono text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <>
              <div className="space-y-3">
                <p className="text-ink-black font-serif">
                  This action <strong className="text-stamp-red">cannot be undone</strong>.
                  This will permanently delete your account and all associated data.
                </p>

                <div className="bg-paper-aged p-4 rounded border border-blueprint-navy/20 space-y-2">
                  <p className="font-mono text-sm text-pencil-gray">
                    The following will be deleted:
                  </p>
                  <ul className="font-mono text-sm text-ink-black space-y-1 list-disc list-inside">
                    <li>Your user profile and settings</li>
                    <li>All credit transaction history</li>
                    <li>Midterm generation history</li>
                    <li>Saved progress and preferences</li>
                    <li>Active subscriptions (if any)</li>
                  </ul>
                </div>

                <p className="text-pencil-gray font-mono text-sm">
                  To confirm, please type <code className="bg-paper-aged px-2 py-0.5 rounded text-stamp-red font-bold">DELETE</code> below:
                </p>

                <input
                  type="text"
                  value={deleteText}
                  onChange={(e) => setDeleteText(e.target.value)}
                  placeholder="Type DELETE"
                  className="w-full px-4 py-3 bg-white border-2 border-blueprint-navy/30 rounded-lg font-mono text-ink-black placeholder:text-pencil-gray/50 focus:outline-none focus:border-stamp-red transition-colors"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 bg-paper-aged text-ink-black font-condensed uppercase tracking-wider rounded hover:bg-blueprint-navy/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleNextStep}
                  className="flex-1 px-4 py-2 bg-stamp-red text-white font-condensed uppercase tracking-wider rounded hover:bg-stamp-red/90 transition-colors"
                >
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-3">
                <p className="text-ink-black font-serif">
                  Final verification step. Please confirm your identity.
                </p>

                <div className="bg-paper-aged p-4 rounded border border-blueprint-navy/20">
                  <p className="font-mono text-sm text-pencil-gray mb-1">
                    Account to delete:
                  </p>
                  <p className="font-serif text-lg text-ink-black">{userName}</p>
                  <p className="font-mono text-sm text-pencil-gray">{userEmail}</p>
                </div>

                <p className="text-pencil-gray font-mono text-sm">
                  To confirm deletion, type your full name exactly as shown above:
                </p>

                <input
                  type="text"
                  value={nameText}
                  onChange={(e) => setNameText(e.target.value)}
                  placeholder={`Type "${userName}"`}
                  className="w-full px-4 py-3 bg-white border-2 border-blueprint-navy/30 rounded-lg font-mono text-ink-black placeholder:text-pencil-gray/50 focus:outline-none focus:border-stamp-red transition-colors"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 px-4 py-2 bg-paper-aged text-ink-black font-condensed uppercase tracking-wider rounded hover:bg-blueprint-navy/10 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleNextStep}
                  className="flex-1 px-4 py-2 bg-stamp-red text-white font-condensed uppercase tracking-wider rounded hover:bg-stamp-red/90 transition-colors"
                >
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 bg-stamp-red/10 rounded-full flex items-center justify-center mx-auto">
                  <Trash2 className="w-8 h-8 text-stamp-red" />
                </div>

                <div>
                  <h3 className="font-serif text-xl text-ink-black mb-2">
                    Final Confirmation
                  </h3>
                  <p className="text-pencil-gray font-mono text-sm">
                    You are about to permanently delete the account for{' '}
                    <strong className="text-ink-black">{userEmail}</strong>
                  </p>
                </div>

                <div className="bg-stamp-red/5 border-2 border-stamp-red/30 rounded-lg p-4">
                  <p className="text-stamp-red font-mono text-sm">
                    This action is irreversible. All data will be lost.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep(2)}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-paper-aged text-ink-black font-condensed uppercase tracking-wider rounded hover:bg-blueprint-navy/10 transition-colors disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-stamp-red text-white font-condensed uppercase tracking-wider rounded hover:bg-stamp-red/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Progress indicator */}
        <div className="flex border-t border-blueprint-navy/10">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1 ${
                s === step
                  ? 'bg-stamp-red'
                  : s < step
                  ? 'bg-stamp-red/50'
                  : 'bg-blueprint-navy/10'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
