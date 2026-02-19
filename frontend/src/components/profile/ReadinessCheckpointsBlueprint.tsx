import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Target, Trophy, FileText, CheckCircle2, Settings, Crown, Shield, Trash2, ArrowRight, X, AlertTriangle } from 'lucide-react';
import type { StudyProgressSnapshot } from '../../lib/studyProgress';
import CustomerPortal from '../CustomerPortal';
import { changePassword, deleteAccount, apiPost, ApiError } from '../../lib/api';
import { useNavigate } from 'react-router-dom';

interface ReadinessCheckpointsBlueprintProps {
    progress?: StudyProgressSnapshot;
    courseSlug?: string | null;
}

export function ReadinessCheckpointsBlueprint({ progress, courseSlug }: ReadinessCheckpointsBlueprintProps) {
    const navigate = useNavigate();
    const [showPortal, setShowPortal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [passwordStep, setPasswordStep] = useState<'request' | 'verify' | 'success'>('request');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');

    const slug = courseSlug ?? undefined;
    const checkpoints = [
        {
            label: "Briefings",
            desc: "Fundamental concepts.",
            completed: progress?.topicBriefingsCompleted,
            status: `${progress?.topicBriefingsRead}/${progress?.topicBriefingsTotal} DONE`,
            icon: BookOpen,
            to: slug ? `/course/${slug}/analysis` : undefined,
        },
        {
            label: "Techniques",
            desc: "Core solving methods.",
            completed: progress?.techniquesCompleted,
            status: `${progress?.techniquesMastered}/${progress?.techniquesTotal} PENDING`,
            icon: Target,
            to: slug ? `/course/${slug}/archive?mode=technique` : undefined,
        },
        {
            label: "Patterns",
            desc: "Recognition drills.",
            completed: progress?.patternsCompleted,
            status: `${progress?.patternsMastered} IDENTIFIED`,
            icon: FileText,
            to: slug ? `/course/${slug}/archive?mode=patterns` : undefined,
        },
        {
            label: "Midterms",
            desc: "Timed simulation.",
            completed: progress?.hasMidtermGenerated,
            status: progress?.midtermsGenerated ? "GENERATED" : "NOT STARTED",
            icon: Trophy,
            to: slug ? `/course/${slug}/archive?mode=exam` : undefined,
        },
    ];

    const handleRequestCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setIsLoading(true);

        try {
            await apiPost('/api/user/request-password-change', {});
            setPasswordStep('verify');
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 503) {
                    setPasswordError('Email service temporarily unavailable. Please contact support@arkived.org');
                } else {
                    setPasswordError(err.message || 'Failed to send verification code');
                }
            } else {
                setPasswordError(err instanceof Error ? err.message : 'Failed to send verification code');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyAndChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');

        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            return;
        }
        if (verificationCode.length !== 6) {
            setPasswordError('Please enter the 6-digit verification code');
            return;
        }

        setIsLoading(true);
        try {
            await changePassword({
                code: verificationCode,
                newPassword: newPassword,
            });
            setPasswordStep('success');
            setPasswordSuccess(true);
            setTimeout(() => {
                setShowPasswordModal(false);
                setPasswordStep('request');
                setVerificationCode('');
                setNewPassword('');
                setConfirmPassword('');
            }, 1500);
        } catch (err) {
            setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClosePasswordModal = () => {
        setShowPasswordModal(false);
        setPasswordStep('request');
        setPasswordError('');
        setPasswordSuccess(false);
        setIsLoading(false);
        setVerificationCode('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleDeleteAccount = async () => {
        setDeleteError('');
        setIsDeleting(true);
        try {
            await deleteAccount();
            localStorage.removeItem('session');
            navigate('/');
        } catch (err) {
            setDeleteError(err instanceof Error ? err.message : 'Failed to delete account');
            setIsDeleting(false);
        }
    };

    const accountActions = [
        {
            id: 'subscription',
            label: 'Manage Subscription',
            subtext: null,
            icon: Crown,
            onClick: () => setShowPortal(true),
            variant: 'primary' as const,
        },
        {
            id: 'password',
            label: 'Change Password',
            subtext: 'Secure your account with a new password',
            icon: Shield,
            onClick: () => setShowPasswordModal(true),
            variant: 'default' as const,
        },
        {
            id: 'delete',
            label: 'Delete Account',
            subtext: 'Permanently remove your account and data',
            icon: Trash2,
            onClick: () => setShowDeleteModal(true),
            variant: 'destructive' as const,
        },
    ];

    return (
        <div className="space-y-10">
            {/* Readiness Checkpoints Section */}
            <section>
                <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-blueprint-navy mb-6 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Readiness Checkpoints
                </h2>

                <div className="grid grid-cols-2 gap-4">
                    {checkpoints.map((item, idx) => {
                        const cardContent = (
                            <>
                                <div className="flex justify-between items-start mb-6">
                                    <item.icon className={`w-6 h-6 stroke-1 ${item.completed ? 'text-archive-green' : 'text-ink-black'}`} />
                                    <div className={`w-3 h-3 border ${item.completed ? 'border-archive-green bg-archive-green' : 'border-pencil-gray/30'}`} />
                                </div>
                                <h3 className="font-mono text-lg font-bold text-ink-black mb-1">{item.label}</h3>
                                <p className="font-mono text-xs text-pencil-gray mb-4">{item.desc}</p>
                                <div className="pt-4 border-t border-blueprint-navy/10 flex items-center gap-2">
                                    <span className={`text-[10px] font-mono font-bold px-2 py-1 ${item.completed ? 'bg-archive-green/10 text-archive-green' : 'bg-paper-cream text-pencil-gray'}`}>
                                        {item.status}
                                    </span>
                                </div>
                            </>
                        );
                        const cardClass = "border border-blueprint-navy/15 bg-white p-5 group hover:border-blueprint-navy/30 hover:bg-paper-cream/50 transition-all cursor-pointer relative overflow-hidden block";
                        return (
                            <motion.div
                                key={item.label}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                {item.to ? (
                                    <Link to={item.to} className={cardClass}>
                                        {cardContent}
                                    </Link>
                                ) : (
                                    <div className={cardClass}>
                                        {cardContent}
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Account Maintenance Section */}
            <section>
                <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-blueprint-navy mb-6 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Account Maintenance
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {accountActions.map((action, idx) => (
                        <motion.button
                            key={action.id}
                            onClick={action.onClick}
                            className={`border bg-white p-5 text-left group transition-all relative overflow-hidden
                                ${action.variant === 'destructive'
                                    ? 'border-stamp-red/20 hover:border-stamp-red hover:bg-stamp-red/5'
                                    : action.variant === 'primary'
                                        ? 'border-blueprint-navy/15 hover:border-blueprint-navy/30 hover:bg-paper-cream/50'
                                        : 'border-blueprint-navy/15 hover:border-blueprint-navy/30 hover:bg-paper-cream/50'
                                }`}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <action.icon className={`w-6 h-6 stroke-1 ${
                                    action.variant === 'destructive' ? 'text-stamp-red' : 'text-ink-black'
                                }`} />
                                {action.variant === 'primary' && (
                                    <ArrowRight className="w-4 h-4 text-blueprint-navy opacity-0 group-hover:opacity-100 transition-opacity" />
                                )}
                            </div>

                            <h3 className={`font-mono text-base font-bold mb-1 ${
                                action.variant === 'destructive' ? 'text-stamp-red' : 'text-ink-black'
                            }`}>
                                {action.label}
                            </h3>
                            {action.subtext && (
                                <p className="font-sans text-xs text-pencil-gray">{action.subtext}</p>
                            )}
                        </motion.button>
                    ))}
                </div>
            </section>

            {/* Customer Portal Modal */}
            <CustomerPortal isOpen={showPortal} onClose={() => setShowPortal(false)} />

            {/* Password Change Modal */}
            <AnimatePresence>
                {showPasswordModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-black/50"
                        onClick={handleClosePasswordModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white border border-blueprint-navy/15 p-6 w-full max-w-md relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={handleClosePasswordModal}
                                className="absolute top-4 right-4 text-pencil-gray hover:text-ink-black"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <h3 className="font-serif text-xl font-bold text-ink-black mb-1">Change Password</h3>
                            <p className="font-sans text-sm text-pencil-gray mb-6">
                                {passwordStep === 'request' && "We'll send a verification code to your email."}
                                {passwordStep === 'verify' && "Enter the 6-digit code and your new password."}
                                {passwordStep === 'success' && "Your password has been updated successfully."}
                            </p>

                            {passwordError && (
                                <div className="mb-4 p-3 bg-stamp-red/10 border border-stamp-red/20 text-stamp-red text-sm flex flex-col gap-2">
                                    <span>{passwordError}</span>
                                    <button
                                        type="button"
                                        onClick={() => setPasswordError('')}
                                        className="self-start font-mono text-xs uppercase tracking-wider text-stamp-red hover:text-stamp-red/80 border border-stamp-red/40 px-3 py-1.5 transition-colors"
                                    >
                                        Clear
                                    </button>
                                </div>
                            )}
                            {passwordSuccess && (
                                <div className="mb-4 p-3 bg-green-100 border border-green-200 text-green-800 text-sm">
                                    Password changed successfully!
                                </div>
                            )}

                            {passwordStep === 'request' && (
                                <form onSubmit={handleRequestCode} className="space-y-4">
                                    <p className="text-sm text-pencil-gray">
                                        We&apos;ll send a 6-digit verification code to your email.
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full py-3 border-2 border-blueprint-navy bg-blueprint-navy text-paper-cream font-mono text-sm uppercase tracking-wider hover:bg-ink-black hover:border-ink-black transition-colors disabled:opacity-50"
                                    >
                                        {isLoading ? 'Sending...' : 'Send Verification Code'}
                                    </button>
                                </form>
                            )}

                            {passwordStep === 'verify' && (
                                <form onSubmit={handleVerifyAndChange} className="space-y-4">
                                    <div>
                                        <label className="block font-mono text-xs uppercase tracking-wider text-pencil-gray mb-1">
                                            Verification Code (6 digits)
                                        </label>
                                        <input
                                            type="text"
                                            value={verificationCode}
                                            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                            className="w-full px-3 py-2 border border-blueprint-navy/20 focus:border-blueprint-navy outline-none"
                                            placeholder="123456"
                                            maxLength={6}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-mono text-xs uppercase tracking-wider text-pencil-gray mb-1">
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full px-3 py-2 border border-blueprint-navy/20 focus:border-blueprint-navy outline-none"
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-mono text-xs uppercase tracking-wider text-pencil-gray mb-1">
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full px-3 py-2 border border-blueprint-navy/20 focus:border-blueprint-navy outline-none"
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full py-3 border-2 border-blueprint-navy bg-blueprint-navy text-paper-cream font-mono text-sm uppercase tracking-wider hover:bg-ink-black hover:border-ink-black transition-colors disabled:opacity-50"
                                    >
                                        {isLoading ? 'Updating...' : 'Update Password'}
                                    </button>
                                </form>
                            )}

                            {passwordStep === 'success' && (
                                <div className="text-center py-4">
                                    <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
                                    <p className="font-mono text-sm text-ink-black">Password updated successfully!</p>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Account Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-black/50"
                        onClick={() => setShowDeleteModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white border border-stamp-red/30 p-6 w-full max-w-md relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="absolute top-4 right-4 text-pencil-gray hover:text-ink-black"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-3 mb-4">
                                <AlertTriangle className="w-8 h-8 text-stamp-red" />
                                <h3 className="font-serif text-xl font-bold text-stamp-red">Delete Account</h3>
                            </div>

                            <p className="font-sans text-sm text-pencil-gray mb-4">
                                This action cannot be undone. All your data, including study progress, saved midterms, and account history will be permanently deleted.
                            </p>

                            {/* DELETE Confirmation Field */}
                            <div className="mb-4">
                                <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
                                    Type <span className="text-stamp-red font-bold">DELETE</span> to confirm
                                </label>
                                <input
                                    type="text"
                                    value={deleteConfirmText}
                                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                                    className="w-full px-3 py-2 border border-stamp-red/30 focus:border-stamp-red outline-none font-mono text-sm"
                                    placeholder="DELETE"
                                    autoComplete="off"
                                />
                            </div>

                            {deleteError && (
                                <div className="mb-4 p-3 bg-stamp-red/10 border border-stamp-red/20 text-stamp-red text-sm">
                                    {deleteError}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        setDeleteConfirmText('');
                                    }}
                                    className="flex-1 py-3 border border-blueprint-navy/20 text-ink-black font-mono text-sm uppercase tracking-wider hover:bg-paper-cream transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteAccount}
                                    disabled={isDeleting || deleteConfirmText !== 'DELETE'}
                                    className="flex-1 py-3 bg-stamp-red text-white font-mono text-sm uppercase tracking-wider hover:bg-stamp-red/90 transition-colors disabled:opacity-50"
                                >
                                    {isDeleting ? 'Deleting...' : 'Delete Account'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
