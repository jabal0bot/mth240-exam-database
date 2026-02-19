import { useState } from 'react';
import { X, Lock, Mail, Check, AlertCircle } from 'lucide-react';
import { apiPost } from '../../lib/api';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
}

type Step = 'request' | 'verify' | 'success';

export function ChangePasswordModal({
  isOpen,
  onClose,
  userEmail
}: ChangePasswordModalProps) {
  const [step, setStep] = useState<Step>('request');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  if (!isOpen) return null;

  const handleRequestCode = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await apiPost('/api/user/request-password-change', {});
      setStep('verify');
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) clearInterval(timer);
          return c - 1;
        });
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await apiPost('/api/user/change-password', {
        code: verificationCode,
        newPassword
      });
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    setStep('request');
    setVerificationCode('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-black/60 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative w-full max-w-md bg-paper-cream rounded-lg shadow-2xl border-2 border-blueprint-navy overflow-hidden">
        <div className="bg-blueprint-navy/10 px-6 py-4 border-b-2 border-blueprint-navy">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-blueprint-navy" />
              <h2 className="font-condensed text-lg font-bold text-blueprint-navy uppercase tracking-wider">
                Change Password
              </h2>
            </div>
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="p-1 hover:bg-blueprint-navy/20 rounded transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5 text-blueprint-navy" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-stamp-red/10 border border-stamp-red text-stamp-red px-4 py-3 rounded font-mono text-sm flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="flex-1">{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="self-start font-mono text-xs uppercase tracking-wider text-stamp-red hover:text-stamp-red/80 border border-stamp-red/40 px-3 py-1.5 transition-colors"
              >
                Clear
              </button>
            </div>
          )}

          {step === 'request' && (
            <>
              <div className="space-y-3">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-blueprint-navy/10 rounded-full flex items-center justify-center">
                    <Mail className="w-8 h-8 text-blueprint-navy" />
                  </div>
                </div>

                <p className="text-ink-black font-serif text-center">
                  We'll send a verification code to your email to confirm it's you.
                </p>

                <div className="bg-paper-aged p-4 rounded border border-blueprint-navy/20">
                  <p className="font-mono text-sm text-pencil-gray">Code will be sent to:</p>
                  <p className="font-mono text-ink-black">{userEmail}</p>
                </div>

                <p className="text-pencil-gray font-mono text-xs text-center">
                  The code will expire in 10 minutes.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 border-2 border-pencil-gray/40 bg-white text-ink-black font-condensed uppercase tracking-wider rounded hover:border-blueprint-navy/40 hover:bg-paper-aged/70 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestCode}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 border-2 border-blueprint-navy bg-blueprint-navy text-paper-cream font-condensed uppercase tracking-wider rounded hover:bg-ink-black hover:border-ink-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      Send Code
                    </>
                  )}
                </button>
              </div>
            </>
          )}

          {step === 'verify' && (
            <>
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-sm text-pencil-gray mb-1">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-3 bg-white border-2 border-blueprint-navy/30 rounded-lg font-mono text-center text-2xl text-ink-black placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors tracking-widest"
                    maxLength={6}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block font-mono text-sm text-pencil-gray mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-4 py-3 bg-white border-2 border-blueprint-navy/30 rounded-lg font-mono text-ink-black placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-sm text-pencil-gray mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-4 py-3 bg-white border-2 border-blueprint-navy/30 rounded-lg font-mono text-ink-black placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
                  />
                </div>

                <p className="text-pencil-gray font-mono text-xs text-center">
                  {countdown > 0 ? (
                    <>Resend code in {countdown}s</>
                  ) : (
                  <button
                    onClick={handleRequestCode}
                    className="text-blueprint-navy font-semibold hover:underline"
                  >
                    Resend code
                  </button>
                  )}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep('request')}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 border-2 border-pencil-gray/40 bg-white text-ink-black font-condensed uppercase tracking-wider rounded hover:border-blueprint-navy/40 hover:bg-paper-aged/70 transition-colors disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={isLoading || verificationCode.length !== 6}
                  className="flex-1 px-4 py-2 border-2 border-blueprint-navy bg-blueprint-navy text-paper-cream font-condensed uppercase tracking-wider rounded hover:bg-ink-black hover:border-ink-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Change Password
                    </>
                  )}
                </button>
              </div>
            </>
          )}

          {step === 'success' && (
            <>
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-serif text-xl text-ink-black">
                  Password Changed!
                </h3>
                <p className="text-pencil-gray font-mono text-sm">
                  Your password has been updated successfully.
                </p>
              </div>

              <button
                onClick={handleClose}
                className="w-full px-4 py-2 border-2 border-blueprint-navy bg-blueprint-navy text-paper-cream font-condensed uppercase tracking-wider rounded hover:bg-ink-black hover:border-ink-black transition-colors"
              >
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
