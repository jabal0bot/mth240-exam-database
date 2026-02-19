import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Fingerprint } from 'lucide-react';
import { EASING, DURATION } from '../../lib/animations';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const [currentTime, setCurrentTime] = useState('00:00:00 Z');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setCurrentTime(timeString + ' Z');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.normal, ease: EASING.entrance },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.slow, ease: EASING.entrance, delay: 0.3 },
    },
  };

  return (
    <div className="min-h-screen bg-paper-base text-ink-body flex relative overflow-hidden"
      style={{
        backgroundColor: '#F3EEE3',
        backgroundImage: `
          linear-gradient(rgba(27, 34, 51, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(27, 34, 51, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        backgroundPosition: '-1px -1px',
      }}
    >
      {/* Google Font for Signature */}
      <link
        href="https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap"
        rel="stylesheet"
      />

      {/* Top bar */}
      <div className="fixed top-0 left-0 w-full h-2 bg-ink-black z-50" />

      {/* Decorative background icons - subtle */}
      <motion.div
        className="fixed top-20 right-20 opacity-[0.03] pointer-events-none hidden lg:block"
        initial={{ opacity: 0, rotate: -10 }}
        animate={{ opacity: 0.03, rotate: 0 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        <Shield size={200} strokeWidth={1} className="text-ink-black" />
      </motion.div>

      <motion.div
        className="fixed bottom-32 left-16 opacity-[0.03] pointer-events-none hidden lg:block"
        initial={{ opacity: 0, rotate: 10 }}
        animate={{ opacity: 0.03, rotate: 0 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <Fingerprint size={160} strokeWidth={1} className="text-ink-black" />
      </motion.div>

      {/* Left Side - Archive Portal (hidden on mobile) */}
      <motion.div
        className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-between p-16"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Top section */}
        <motion.div variants={itemVariants} className="flex items-start justify-between">
          <div className="inline-flex items-center gap-2">
            <div className="w-2 h-2 bg-stamp-red rounded-full animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink-muted">
              Section A-14 // Archive Level
            </span>
          </div>
          <span className="font-mono text-[10px] text-ink-muted/60 tracking-widest">
            REF: 99-Z
          </span>
        </motion.div>

        {/* Main content */}
        <motion.div variants={itemVariants} className="relative">
          {/* CONFIDENTIAL stamp - subtle */}
          <motion.div
            className="absolute -top-8 -right-4 pointer-events-none hidden xl:block"
            initial={{ opacity: 0, scale: 0.8, rotate: -20 }}
            animate={{ opacity: 0.4, scale: 1, rotate: -12 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <div
              className="border-4 border-stamp-red/50 text-stamp-red/50 px-4 py-2 font-sans font-black text-2xl uppercase tracking-widest"
              style={{
                maskImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              }}
            >
              Confidential
            </div>
          </motion.div>

          <h1 className="font-serif font-bold text-ink-black text-5xl leading-[1.1] max-w-md tracking-tight">
            Engineering
            <br />
            <span className="italic">Archive Access</span>
          </h1>

          <motion.div
            className="h-[2px] w-32 mt-6 mb-6"
            style={{ background: '#D9B45A' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.6, duration: 0.8, ease: EASING.entrance }}
          />

          <p className="font-serif text-ink-muted text-base max-w-sm leading-relaxed italic">
            Authorized personnel only. All access attempts are logged and monitored by central archive security.
          </p>
        </motion.div>

        {/* Signature section */}
        <motion.div variants={itemVariants} className="flex items-end justify-between">
          <div className="flex items-end gap-4">
            <div className="border-t border-ink-black/20 w-48 pt-2 relative">
              <p
                className="text-4xl text-ink-black/80 absolute -top-10 left-0 -rotate-2"
                style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
              >
                H. Arkwright
              </p>
              <p className="font-mono text-[9px] uppercase text-ink-muted/60 tracking-[0.2em] mt-1">
                Chief Archivist
              </p>
            </div>
            <div className="border border-ink-black/10 p-2 bg-paper-surface/50">
              <Fingerprint className="w-5 h-5 text-ink-muted/40" strokeWidth={1.5} />
            </div>
          </div>

          {/* Status indicators */}
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-600 shadow-[0_0_8px_rgba(22,163,74,0.6)]" />
            <span className="font-mono text-[9px] text-ink-muted/60 uppercase tracking-widest">
              System Online
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <motion.div
          className="w-full max-w-md relative"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Folder tab */}
          <div className="w-28 h-8 bg-paper-surface border-t border-l border-r border-ink-black/20 rounded-t-lg ml-6 relative z-0 top-[1px] flex items-center justify-center">
            <span className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-widest">
              Auth_01
            </span>
          </div>

          {/* Main card */}
          <div
            className="bg-paper-surface border border-ink-black/20 shadow-[0_20px_40px_rgba(27,34,51,0.08)] relative z-10 pt-6 pb-8 px-8 sm:px-10 rounded-sm rounded-tr-[32px]"
            style={{ backgroundColor: '#F8F3E8' }}
          >
            {/* Corner fold */}
            <div
              className="absolute top-0 right-0 w-[36px] h-[36px] rounded-bl-lg shadow-sm border-b border-l border-ink-black/10"
              style={{ backgroundColor: '#E7DDCB' }}
            />

            {/* Status dots */}
            <div className="absolute top-4 right-12 flex gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-ink-black/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-ink-black/20" />
              <div className="w-1.5 h-1.5 rounded-full bg-ink-black/20" />
            </div>

            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                className="inline-flex items-center justify-center w-11 h-11 bg-ink-black text-paper-surface rounded-full mb-4 shadow-sm"
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <Shield size={20} strokeWidth={1.5} />
              </motion.div>
              <h2 className="font-sans font-bold text-xl text-ink-black uppercase tracking-[0.2em] leading-none mb-1">
                Arkived
              </h2>
              <p className="font-serif text-ink-muted text-sm italic">
                Student Engineering Logbook
              </p>
            </div>

            {/* Form content */}
            {children}

            {/* Footer stamp */}
            <div className="mt-6 pt-4 border-t border-dashed border-ink-black/20 flex items-center justify-between">
              <div
                className="border border-ink-black/30 text-ink-muted px-2 py-1 text-[9px] font-mono uppercase tracking-wider transform -rotate-1"
                style={{ fontFamily: 'IBM Plex Mono, monospace' }}
              >
                Authorized<br />Personnel
              </div>
              <div className="text-right">
                <span className="block text-[9px] font-mono text-ink-muted/60 uppercase tracking-wider">
                  Terminal
                </span>
                <span className="text-[10px] font-mono text-ink-black">
                  {currentTime}
                </span>
              </div>
            </div>
          </div>

          {/* Card stack effect */}
          <div
            className="absolute top-3 left-2 right-[-10px] bottom-[-10px] border border-ink-black/30 rounded-sm -z-10 shadow-sm"
            style={{ backgroundColor: '#E7DDCB' }}
          />
          <div
            className="absolute top-6 left-4 right-[-20px] bottom-[-20px] border border-ink-black/20 rounded-sm -z-20 shadow-sm"
            style={{ backgroundColor: '#fffcf5' }}
          />
        </motion.div>
      </div>

      {/* Copyright */}
      <div className="fixed bottom-3 text-center w-full pointer-events-none z-10">
        <p className="text-[9px] font-mono text-ink-muted/40 uppercase tracking-[0.2em]">
          © 2025 Arkived Systems. Dept of Engineering.
        </p>
      </div>
    </div>
  );
}
