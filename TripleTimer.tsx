'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const TripleTimer = () => {
  const [time, setTime] = useState(new Date());
  const [isTimerMode, setIsTimerMode] = useState(false); // Toggle between live clock & countdown
  const [secondsLeft, setSecondsLeft] = useState(300); // Example: 5 min session

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());

      if (isTimerMode && secondsLeft > 0) {
        setSecondsLeft((prev) => prev - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerMode, secondsLeft]);

  const hours = time.getHours().toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const day = time.toLocaleString('en-US', { weekday: 'short' });
  const date = time.getDate().toString().padStart(2, '0');

  // Striped number effect using background clip
  const StripedNumber = ({ num }: { num: string }) => (
    <motion.span
      className="text-[13rem] md:text-[16rem] font-bold leading-none tracking-[-0.05em]"
      style={{
        background: 'repeating-linear-gradient(135deg, #ffffff, #ffffff 12px, #000000 12px, #000000 24px)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}
      initial={{ opacity: 0.8, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {num}
    </motion.span>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center overflow-hidden relative">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#222_1px,transparent_1px),linear-gradient(to_bottom,#222_1px,transparent_1px)] bg-[size:40px_40px] opacity-30" />

      <div className="relative w-full max-w-md mx-auto px-6">
        {/* Top Title - Like original */}
        <div className="text-center mb-8">
          <motion.h1 
            className="text-4xl font-semibold text-white tracking-widest"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            TRIPLE
          </motion.h1>
          <p className="text-[#22D3EE] text-sm tracking-[3px] mt-1">by TruePresence</p>
        </div>

        {/* Main Watch Face */}
        <div className="relative mx-auto w-[320px] h-[320px] md:w-[380px] md:h-[380px]">
          <div className="absolute inset-0 border-[14px] border-[#1F1F1F] rounded-full shadow-2xl" />

          {/* Inner Circle */}
          <div className="absolute inset-[18px] border border-[#333] rounded-full flex items-center justify-center bg-black">

            {/* Time Display */}
            <div className="text-center relative">
              <div className="flex items-baseline justify-center gap-3">
                <StripedNumber num={isTimerMode ? 
                  Math.floor(secondsLeft / 60).toString().padStart(2, '0') : hours} 
                />
                <span className="text-7xl text-white/60 font-light">:</span>
                <StripedNumber num={isTimerMode ? 
                  (secondsLeft % 60).toString().padStart(2, '0') : minutes} 
                />
              </div>

              {/* Date */}
              <div className="mt-4 flex items-center justify-center gap-6 text-white/70 text-xl">
                <span>{day}</span>
                <span className="text-2xl font-light">{date}</span>
                {!isTimerMode && <span className="text-[#22D3EE]">58</span>}
              </div>
            </div>

            {/* Tiny Icons (Shield + Camera like original) */}
            <div className="absolute top-8 left-8 text-[#22D3EE]">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 8.944 11.922.42.095.858.143 1.295.143a3 3 0 01.13-6" />
              </svg>
            </div>

            <div className="absolute bottom-8 right-8 text-[#22D3EE]">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2 2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 012-2 2 2 0 01-2-2 2 2 0 012-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 9a2 2 0 01-2 2 2 2 0 002 2 2 2 0 01-2 2" />
              </svg>
            </div>
          </div>

          {/* Outer Glow Ring */}
          <motion.div 
            className="absolute inset-0 border-[6px] border-[#22D3EE]/30 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* Controls */}
        <div className="mt-10 flex justify-center gap-4">
          <button
            onClick={() => setIsTimerMode(false)}
            className={`px-6 py-3 rounded-full text-sm font-medium transition-all ${!isTimerMode ? 'bg-[#22D3EE] text-black' : 'bg-white/10 text-white'}`}
          >
            Live Clock
          </button>
          <button
            onClick={() => {
              setIsTimerMode(true);
              setSecondsLeft(300); // Reset to 5 minutes
            }}
            className={`px-6 py-3 rounded-full text-sm font-medium transition-all ${isTimerMode ? 'bg-[#22D3EE] text-black' : 'bg-white/10 text-white'}`}
          >
            Session Timer (5 min)
          </button>
        </div>

        <p className="text-center text-white/50 text-xs mt-8 tracking-widest">
          TRUEPRESENCE • SECURE ATTENDANCE
        </p>
      </div>
    </div>
  );
};

export default TripleTimer;