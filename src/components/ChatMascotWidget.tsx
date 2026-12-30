import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, X } from 'lucide-react';
import { Lang } from '../data/translations';

interface ChatMascotWidgetProps {
  lang: Lang;
  open: boolean;
  onToggle: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ChatMascotWidget({ lang, open, onToggle }: ChatMascotWidgetProps) {
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Reveal greeting bubble smoothly shortly after page load
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBubbleVisible(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  // Track scroll position for the glossy scroll-to-top orb button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 180);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showBubble = bubbleVisible && !bubbleDismissed && !open;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-5 z-40 flex flex-col items-end pointer-events-none select-none">
      {/* Floating Speech Bubble Above Mascot */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            key="mascot-bubble"
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            className="pointer-events-auto relative mb-1.5 mr-1 max-w-[230px] sm:max-w-[250px] rounded-[22px] bg-white dark:bg-[#0B2A33] border border-[#0D5466]/12 dark:border-[#BC832A]/30 shadow-[0_12px_32px_rgba(13,84,102,0.18)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] pl-4 pr-2.5 py-2.5 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={onToggle}
              className="text-left text-[13.5px] sm:text-[14.5px] font-bold leading-snug text-[#0D5466] dark:text-white hover:text-[#BC832A] dark:hover:text-[#E9C789] transition-colors cursor-pointer"
            >
              {lang === 'ID' ? (
                <>
                  Halo, ada yang bisa
                  <br />
                  dibantu?
                </>
              ) : (
                <>
                  Hi, is there anything
                  <br />
                  we can help?
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={lang === 'ID' ? 'Tutup sapaan' : 'Dismiss greeting'}
              onClick={(e) => {
                e.stopPropagation();
                setBubbleDismissed(true);
              }}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#0D5466]/55 dark:text-slate-300/70 hover:text-[#0D5466] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Speech Bubble Downward Pointer Tail */}
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] right-[34px] w-3.5 h-3.5 rotate-45 bg-white dark:bg-[#0B2A33] border-r border-b border-[#0D5466]/12 dark:border-[#BC832A]/30"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Row: Glossy Scroll-To-Top Orb + Animated Waving Mascot */}
      <div className="flex items-end gap-1.5 sm:gap-2">
        {/* Glossy Circular Scroll-to-Top Button (Left of Mascot) */}
        <AnimatePresence>
          {showScrollTop && !open && (
            <motion.button
              key="scroll-top-orb"
              type="button"
              onClick={scrollToTop}
              aria-label={lang === 'ID' ? 'Kembali ke atas' : 'Scroll to top'}
              initial={{ opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: 10 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="pointer-events-auto relative mb-7 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-[0_8px_22px_rgba(13,84,102,0.42)] ring-2 ring-white/80 dark:ring-[#06181D] cursor-pointer overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, #2B93AD 0%, #0D5466 62%, #07323D 100%)',
              }}
            >
              {/* Inner glossy dome highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 left-2 right-2 h-3.5 rounded-full bg-gradient-to-b from-white/55 to-transparent"
              />
              {/* Subtle Antique Gold rim ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[3px] rounded-full border border-[#E2B25D]/45"
              />
              <ArrowUp className="relative z-10 w-5 h-5 stroke-[2.6] drop-shadow-sm" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Animated Waving 3D-Shaded Mascot Button */}
        <motion.button
          type="button"
          onClick={onToggle}
          aria-label={open ? 'Tutup chat WhatsApp' : 'Konsultasi via WhatsApp'}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="pointer-events-auto relative w-[84px] h-[108px] sm:w-[96px] sm:h-[122px] flex items-end justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BC832A] rounded-2xl"
        >
          {/* Floating Ground Shadow */}
          <motion.span
            aria-hidden="true"
            animate={{ scaleX: [1, 0.84, 1], opacity: [0.3, 0.16, 0.3] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-14 h-2.5 rounded-full bg-[#0D5466] blur-[3px]"
          />

          {/* Articulated SVG Robot Mascot (Deep Teal + Antique Gold + Pearl White) */}
          <motion.svg
            viewBox="0 0 140 175"
            className="w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(7,35,43,0.28)]"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              {/* Deep Teal 3D Glossy Shell */}
              <linearGradient id="gmTeal3d" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E7D94" />
                <stop offset="48%" stopColor="#0D5466" />
                <stop offset="100%" stopColor="#062D37" />
              </linearGradient>

              {/* Helmet Gloss Highlight */}
              <radialGradient id="gmTealDome" cx="35%" cy="22%" r="72%">
                <stop offset="0%" stopColor="#42A6BE" />
                <stop offset="45%" stopColor="#0D5466" />
                <stop offset="100%" stopColor="#05262F" />
              </radialGradient>

              {/* Pearl White Suit */}
              <linearGradient id="gmPearl" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#EDF3F5" />
                <stop offset="100%" stopColor="#CBD8DC" />
              </linearGradient>

              {/* Antique Gold Accent */}
              <linearGradient id="gmGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F0CA7A" />
                <stop offset="55%" stopColor="#BC832A" />
                <stop offset="100%" stopColor="#855814" />
              </linearGradient>

              {/* Dark Face Screen Visor */}
              <linearGradient id="gmVisor" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#092128" />
                <stop offset="100%" stopColor="#020B0E" />
              </linearGradient>
            </defs>

            {/* ---- LEGS & SHOES ---- */}
            <g>
              {/* Left Leg */}
              <rect x="52" y="126" width="16" height="24" rx="7" fill="url(#gmPearl)" stroke="#B7C9CE" strokeWidth="1" />
              <rect x="52" y="135" width="16" height="5" rx="2" fill="url(#gmTeal3d)" />
              <ellipse cx="59" cy="154" rx="12" ry="7.5" fill="url(#gmTeal3d)" />
              <ellipse cx="57" cy="151" rx="5.5" ry="2.2" fill="#FFFFFF" opacity="0.28" />

              {/* Right Leg */}
              <rect x="78" y="126" width="16" height="24" rx="7" fill="url(#gmPearl)" stroke="#B7C9CE" strokeWidth="1" />
              <rect x="78" y="135" width="16" height="5" rx="2" fill="url(#gmTeal3d)" />
              <ellipse cx="87" cy="154" rx="12" ry="7.5" fill="url(#gmTeal3d)" />
              <ellipse cx="85" cy="151" rx="5.5" ry="2.2" fill="#FFFFFF" opacity="0.28" />
            </g>

            {/* ---- LEFT ARM (resting down happily) ---- */}
            <motion.g
              style={{ transformOrigin: '99px 89px' }}
              animate={{ rotate: [0, 5, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="97" y="86" width="14" height="26" rx="7" transform="rotate(-12 104 99)" fill="url(#gmTeal3d)" />
              <circle cx="109" cy="113" r="8" fill="url(#gmTeal3d)" />
              <circle cx="107" cy="110" r="2.6" fill="#FFFFFF" opacity="0.3" />
            </motion.g>

            {/* ---- RIGHT ARM (articulated friendly waving hand!) ---- */}
            <motion.g
              style={{ transformOrigin: '47px 92px' }}
              animate={{ rotate: [0, -16, 10, -14, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Upper arm */}
              <rect x="28" y="81" width="22" height="12" rx="6" transform="rotate(24 39 87)" fill="url(#gmTeal3d)" />
              {/* Forearm waving up */}
              <motion.g
                style={{ transformOrigin: '29px 83px' }}
                animate={{ rotate: [-6, 16, -8, 14, -6] }}
                transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
              >
                <rect x="19" y="59" width="13" height="25" rx="6.5" transform="rotate(-20 25 71)" fill="url(#gmTeal3d)" />
                {/* Waving Palm & Cute Fingers */}
                <g transform="translate(8,40) rotate(-18 12 14)">
                  <rect x="5" y="10" width="14" height="13" rx="6" fill="url(#gmTeal3d)" />
                  <rect x="3" y="3" width="3.5" height="9" rx="1.75" fill="#176F85" />
                  <rect x="7.5" y="1" width="3.5" height="10" rx="1.75" fill="#1E7D94" />
                  <rect x="12" y="2" width="3.5" height="9.5" rx="1.75" fill="#176F85" />
                  <rect x="16.5" y="5" width="3.2" height="8" rx="1.6" fill="#0D5466" />
                  <rect x="0.5" y="13" width="6" height="3.6" rx="1.8" transform="rotate(-35 3 14)" fill="#1E7D94" />
                </g>
              </motion.g>
            </motion.g>

            {/* ---- TORSO & TIE ---- */}
            <g>
              {/* Waist Joint */}
              <rect x="56" y="121" width="34" height="9" rx="4.5" fill="url(#gmTeal3d)" />
              {/* Chest Armor Pearl White */}
              <path
                d="M47 90 C47 82, 99 82, 99 90 L96 121 C96 126, 50 126, 50 121 Z"
                fill="url(#gmPearl)"
                stroke="#C5D5DA"
                strokeWidth="1"
              />
              {/* Collar Line */}
              <path d="M58 84 L73 95 L88 84" fill="none" stroke="#9EB4BA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Animated Subtle Tie */}
              <motion.g
                style={{ transformOrigin: '73px 93px' }}
                animate={{ rotate: [-2.5, 2.5, -2.5] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <polygon points="69,92 77,92 75,97 71,97" fill="url(#gmGold)" />
                <polygon points="71,97 75,97 78,113 73,119 68,113" fill="url(#gmTeal3d)" />
              </motion.g>
              {/* Glossy Chest Rim */}
              <ellipse cx="62" cy="96" rx="7" ry="2.6" transform="rotate(-18 62 96)" fill="#FFFFFF" opacity="0.7" />
              {/* Tiny WhatsApp Online Dot on Chest */}
              <circle cx="92" cy="96" r="4.2" fill="#25D366" stroke="#FFFFFF" strokeWidth="1.6" />
            </g>

            {/* ---- HEAD (gentle warm tilt) ---- */}
            <motion.g
              style={{ transformOrigin: '73px 82px' }}
              animate={{ rotate: [-2.5, 3, -2.5] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Side Ear Headphones */}
              <rect x="33" y="42" width="11" height="22" rx="5.5" fill="url(#gmGold)" />
              <rect x="102" y="42" width="11" height="22" rx="5.5" fill="url(#gmGold)" />

              {/* Main Glossy Dome Helmet */}
              <rect x="39" y="18" width="68" height="64" rx="28" fill="url(#gmTealDome)" />
              {/* Specular Top Reflection */}
              <path
                d="M52 29 C62 22, 82 22, 92 29"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.32"
              />

              {/* Forehead Golden Check Emblem */}
              <motion.g
                animate={{ opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <circle cx="73" cy="28" r="6" fill="url(#gmGold)" />
                <path
                  d="M70.2 28.2 L72.2 30.2 L76 26"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.g>

              {/* Glossy Face Visor Screen */}
              <rect x="47" y="36" width="52" height="36" rx="16" fill="url(#gmVisor)" />
              <path
                d="M55 41 C63 38, 82 38, 90 41"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.16"
              />

              {/* Happy Curved Smiling Eyes (blink periodically) */}
              <motion.g
                style={{ transformOrigin: '73px 51px' }}
                animate={{ scaleY: [1, 1, 0.15, 1, 1] }}
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  times: [0, 0.88, 0.92, 0.96, 1],
                  ease: 'easeInOut',
                }}
              >
                <path
                  d="M56.5 52.5 Q62 44.5 67.5 52.5"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <path
                  d="M78.5 52.5 Q84 44.5 89.5 52.5"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* Cute Happy Smile */}
              <path
                d="M66.5 59 Q73 67.5 79.5 59 Z"
                fill="#FFFFFF"
              />

              {/* Warm Subtle Cheek Blush */}
              <ellipse cx="56" cy="59" rx="3.8" ry="2.2" fill="#E2B25D" opacity="0.38" />
              <ellipse cx="90" cy="59" rx="3.8" ry="2.2" fill="#E2B25D" opacity="0.38" />
            </motion.g>
          </motion.svg>

          {/* Subtle Close Icon Badge when Drawer Is Open */}
          <AnimatePresence>
            {open && (
              <motion.span
                key="mascot-close-badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute top-1 right-1 w-7 h-7 rounded-full bg-[#0D5466] text-white border-2 border-white shadow-lg flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
