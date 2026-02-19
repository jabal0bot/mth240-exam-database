import { motion } from 'framer-motion';
import { User, Settings } from 'lucide-react';
import { EASING } from '../../lib/animations';

interface ProfileDossierProps {
  user: {
    name?: string;
    email: string;
    created_at: string;
    plan: 'free' | 'starter' | 'unlimited';
  };
  onManageSubscription?: () => void;
}

export function ProfileDossier({ user, onManageSubscription }: ProfileDossierProps) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -20, rotate: -1 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 0.6, ease: EASING.entrance }}
      className="relative w-full max-w-sm mx-auto md:w-80 flex-shrink-0"
    >
      {/* Paper Clip Visual */}
      <div className="absolute -top-4 left-8 z-20 w-8 h-12 border-4 border-zinc-400 rounded-b-full border-t-0 opacity-80" />

      {/* ID Card Container */}
      <div className="bg-[#fcfbf9] rounded-lg shadow-xl overflow-hidden border border-zinc-200 relative transform transition-transform hover:rotate-1">
        
        {/* Gritty Texture Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
             style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
        />

        {/* Header Section */}
        <div className="bg-blueprint-navy/10 border-b border-blueprint-navy/20 p-4 flex justify-between items-start">
            <div>
                <h3 className="font-serif text-sm font-bold text-blueprint-navy tracking-widest uppercase">Student ID</h3>
                <p className="font-mono text-[10px] text-blueprint-navy/60 tracking-widest">UNIVERSITY OF WATERLOO</p>
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-blueprint-navy/30 flex items-center justify-center">
                <div className="w-4 h-4 bg-blueprint-navy/20 rounded-full" />
            </div>
        </div>

        {/* Photo & Main Info */}
        <div className="p-6 relative">
            <div className="flex gap-4">
                {/* Photo Area */}
                <div className="w-24 h-32 bg-zinc-100 border-2 border-dashed border-zinc-300 flex items-center justify-center relative shadow-inner">
                    <User className="w-12 h-12 text-zinc-300" />
                    {/* Photo Stamp */}
                    <div className="absolute -bottom-3 -right-3 w-16 h-16 border-2 border-stamp-red/40 rounded-full flex items-center justify-center transform -rotate-12 opacity-60 pointer-events-none">
                       <span className="text-[8px] font-bold text-stamp-red uppercase tracking-widest text-center leading-tight">Official<br/>Document</span>
                    </div>
                </div>

                {/* Text Details */}
                <div className="flex-1 space-y-2 pt-1">
                    <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">Surname</p>
                        <p className="font-serif text-lg font-bold text-ink-black leading-none">{user.name?.split(' ').pop() || 'UNKNOWN'}</p>
                    </div>
                    <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">Given Names</p>
                        <p className="font-serif text-sm text-ink-black leading-tight">{user.name?.split(' ').slice(0, -1).join(' ') || 'STUDENT'}</p>
                    </div>
                </div>
            </div>

            {/* Access Stamp */}
            <div className="mt-6 border-t-2 border-b-2 border-double border-zinc-200 py-2 flex justify-between items-center group">
                <div>
                     <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">Clearance</p>
                     <p className="font-mono text-xs font-bold text-ink-black uppercase">{user.plan}</p>
                </div>
                {user.plan === 'unlimited' && (
                    <motion.div
                        initial={{ scale: 1.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5, type: 'spring' }}
                        className="border-2 border-stamp-red text-stamp-red px-2 py-1 transform -rotate-6 mask-grunge"
                    >
                        <span className="font-bold text-xs uppercase tracking-widest">UNLIMITED</span>
                    </motion.div>
                )}
            </div>

            {/* Manage Subscription Button - Only for paid plans */}
            {user.plan !== 'free' && onManageSubscription && (
                <motion.button
                    onClick={onManageSubscription}
                    className="w-full mt-4 py-2 border border-blueprint-navy/30 bg-blueprint-navy/5 text-blueprint-navy font-condensed text-xs uppercase tracking-widest hover:bg-blueprint-navy/10 hover:border-blueprint-navy/50 transition-colors flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <Settings className="w-3 h-3" />
                    Manage Subscription
                </motion.button>
            )}

            {/* Barcode Mockup */}
            <div className="mt-6">
                 <div className="h-12 bg-zinc-900 w-full flex items-end justify-between px-1 pb-1 overflow-hidden" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 98% 100%, 2% 100%, 0 90%)'}}>
                    {/* Generative barcode lines */}
                    {Array.from({ length: 40 }).map((_, i) => (
                        <div key={i} style={{ width: Math.random() > 0.5 ? '2px' : '4px', height: '100%', background: 'white', opacity: Math.random() > 0.3 ? 0 : 1 }} />
                    ))}
                 </div>
                 <p className="text-center font-mono text-[10px] tracking-[0.3em] mt-1 text-zinc-500">{user.email.split('@')[0].toUpperCase()}</p>
            </div>
        </div>

        {/* Footer */}
        <div className="bg-zinc-50 p-3 border-t border-zinc-200 text-center">
            <p className="font-serif text-[10px] italic text-zinc-400">Valid until graduation or revocation.</p>
        </div>
      </div>
    </motion.aside>
  );
}
