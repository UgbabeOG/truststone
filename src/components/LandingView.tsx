import { ShieldCheck, TrendingUp, Sparkles, ArrowRight, Lock, Award, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingViewProps {
  onGetStarted: () => void;
}

export default function LandingView({ onGetStarted }: LandingViewProps) {
  // Exact path of the generated human hero image
  const heroImageSrc = '/src/assets/images/banking_landing_hero_1782901558498.jpg';

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-y-auto scrollbar-none pb-6">
      {/* App Header Bar */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur z-20 shrink-0 sticky top-0">
        <div className="flex items-center gap-1.5">
          <div className="w-8 h-8 rounded-xl bg-blue-900 flex items-center justify-center text-white font-bold text-sm shadow-md">
            TS
          </div>
          <span className="font-sans font-bold tracking-tight text-slate-900 text-base">TrustStone</span>
        </div>
        <button
          onClick={onGetStarted}
          className="px-3.5 py-1.5 bg-blue-900 text-white hover:bg-blue-800 transition rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
        >
          Access App
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Hero Section Bento Card */}
        <div className="relative overflow-hidden bg-slate-950 text-white rounded-[2rem] p-6 shadow-xl border border-slate-900">
          {/* Background Decorative Circles */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-slate-800/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-900/40 border border-blue-500/30 rounded-full w-fit"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">
                Established 1892 • Premium Banking
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-2xl font-bold tracking-tight leading-none text-white font-sans"
            >
              The Gold Standard of <span className="text-blue-400">Traditional Wealth</span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xs text-slate-300 leading-relaxed max-w-sm"
            >
              Insured safety meets modern velocity. Manage your personal accounts, credit lines, and investments with premium traditional service, now fully redesigned for your mobile lifestyle.
            </motion.p>

            {/* Action Trigger */}
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              onClick={onGetStarted}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl text-xs tracking-wide shadow-lg shadow-blue-500/35 transition active:scale-[0.98] cursor-pointer"
            >
              Enter Secure Portal
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Generated Human Mockup Showcase Bento Card */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-4 shadow-xs space-y-3">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Our Core Promise</h3>
          <div className="relative rounded-2xl overflow-hidden aspect-[16/9] shadow-md border border-slate-200">
            <img
              src={heroImageSrc}
              alt="Smiling customer with banking app"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-4">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Trusted by 2M+ Clients</span>
              <p className="text-xs text-white font-medium leading-tight mt-0.5">
                &ldquo;My grandfather deposited his first salary here. Today, I track my investment portfolio from my smartphone.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Key Product Offerings */}
        <div className="space-y-3">
          <div className="px-2">
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">Why Choose TrustStone?</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">We combine generational trust with high-tech speed.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="flex gap-3.5 p-3.5 rounded-[2rem] border border-slate-200 bg-white shadow-xs hover:border-blue-200 transition-all">
              <div className="p-2.5 bg-blue-50 text-blue-900 rounded-2xl shrink-0 h-fit">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">4.85% APY Savings Rate</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                  Grow your money at over 10x the national average. Insured, flexible, and completely fee-free.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 p-3.5 rounded-[2rem] border border-slate-200 bg-white shadow-xs hover:border-blue-200 transition-all">
              <div className="p-2.5 bg-slate-50 text-slate-800 rounded-2xl shrink-0 h-fit">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">FDIC Insured Up to $250k</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                  Your deposits are backed by the full faith and credit of the United States government.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 p-3.5 rounded-[2rem] border border-slate-200 bg-white shadow-xs hover:border-blue-200 transition-all">
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl shrink-0 h-fit">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Biometric Safeguard</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                  Zero-Knowledge security vaults backed by FaceID, fingerprint checks, and hardware encryption.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Security Footnote */}
      <div className="mt-auto px-6 py-6 bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-[10px] font-bold text-white uppercase tracking-wider">A Century of Stewardship</span>
        </div>
        <p className="text-[9px] leading-relaxed text-slate-400">
          TrustStone Bank N.A. Member FDIC. Equal Housing Lender. Wealth management services offered through TrustStone Wealth Advisors, Inc., a registered investment adviser.
        </p>
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-800 text-[9px] text-slate-500">
          <span>© 2026 TrustStone Bank</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-blue-500" /> Verified Secure
          </span>
        </div>
      </div>
    </div>
  );
}
