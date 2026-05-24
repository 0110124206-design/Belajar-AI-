import React from "react";
import { motion } from "motion/react"; // fallback to standard motion if needed, but motion exports from 'motion' as well. We will use standard 'motion' exports which works perfectly in newer package.jsons too

export type MascotEmotion = "idle" | "thinking" | "happy" | "sad" | "confused";

interface MascotBubbleProps {
  emotion: MascotEmotion;
  bubbleText?: string;
  className?: string;
}

export const MascotBubble: React.FC<MascotBubbleProps> = ({
  emotion,
  bubbleText,
  className = ""
}) => {
  // Let's customize features based on the emotion
  const getMascotFeatures = () => {
    switch (emotion) {
      case "thinking":
        return {
          bg: "bg-amber-50 border-amber-200",
          eyeClass: "h-3 w-3 bg-slate-800 rounded-full",
          beakClass: "border-t-[8px] border-t-amber-500 border-x-[5px] border-x-transparent h-0 w-0",
          animation: {
            y: [0, -4, 0],
            transition: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
          },
          blush: true,
          thinkingBubbles: true
        };
      case "happy":
        return {
          bg: "bg-emerald-50 border-emerald-200",
          eyeClass: "text-emerald-600 font-bold text-lg select-none leading-none",
          beakClass: "border-t-[10px] border-t-amber-500 border-x-[6px] border-x-transparent h-0 w-0 scale-y-[-1]",
          animation: {
            scale: [1, 1.05, 1],
            y: [0, -8, 0],
            transition: { repeat: Infinity, duration: 1, ease: "easeInOut" }
          },
          blush: true,
          wingAnimation: {
            rotate: [0, -20, 20, -20, 0],
            transition: { repeat: Infinity, duration: 0.8 }
          }
        };
      case "sad":
        return {
          bg: "bg-rose-50 border-rose-200",
          eyeClass: "text-rose-600 font-bold text-lg select-none leading-none",
          beakClass: "border-t-[8px] border-t-amber-600 border-x-[5px] border-x-transparent h-0 w-0",
          animation: {
            x: [0, -2, 2, -2, 2, 0],
            transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
          },
          blush: false,
          tears: true
        };
      case "confused":
        return {
          bg: "bg-purple-50 border-purple-200",
          eyeClass: "text-purple-700 font-bold text-sm select-none leading-none @animate-spin",
          beakClass: "border-t-[8px] border-t-amber-500 border-x-[5px] border-x-transparent h-0 w-0 rotate-12",
          animation: {
            rotate: [-3, 3, -3],
            transition: { repeat: Infinity, duration: 1.2, ease: "easeInOut" }
          },
          sweat: true,
          blush: false
        };
      case "idle":
      default:
        return {
          bg: "bg-indigo-50 border-indigo-200",
          eyeClass: "h-3.5 w-3.5 bg-slate-800 rounded-full",
          beakClass: "border-t-[10px] border-t-amber-500 border-x-[6px] border-x-transparent h-0 w-0",
          animation: {
            y: [0, -3, 0],
            transition: { repeat: Infinity, duration: 2.5, ease: "easeInOut" }
          },
          blush: true
        };
    }
  };

  const features = getMascotFeatures();

  return (
    <div className={`flex flex-col md:flex-row items-center gap-6 p-4 rounded-3xl border-2 shadow-sm ${features.bg} ${className} transition-colors duration-500`}>
      {/* Mascot character */}
      <div className="relative flex-shrink-0">
        {/* Thinking sparkles */}
        {features.thinkingBubbles && (
          <div className="absolute -top-6 -right-2 flex gap-1 items-end">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-bounce flex items-center justify-center" style={{ animationDelay: '305ms' }}>
              <span className="text-[8px] text-white">💡</span>
            </span>
          </div>
        )}

        {/* Confused sweat drops */}
        {features.sweat && (
          <div className="absolute -top-3 -left-1 flex flex-col gap-1 items-center animate-pulse">
            <div className="w-1.5 h-3 bg-blue-400 rounded-full transform -rotate-12"></div>
            <div className="w-1 h-2 bg-blue-300 rounded-full transform -rotate-12"></div>
          </div>
        )}

        {/* Mascot Body Container */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg
            className="w-full h-full drop-shadow-md"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Feet */}
            <path d="M 33,83 C 33,87 43,87 43,83 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
            <path d="M 57,83 C 57,87 67,87 67,83 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />

            {/* Wings / Arms */}
            {/* Left Wing */}
            <path
              d="M 23,45 C 10,48 12,65 24,62"
              fill={emotion === "sad" ? "#94A3B8" : "#6366F1"}
              stroke={emotion === "sad" ? "#475569" : "#4338CA"}
              strokeWidth="2"
            />
            {/* Right Wing */}
            <path
              d="M 77,45 C 90,48 88,65 76,62"
              fill={emotion === "sad" ? "#94A3B8" : "#6366F1"}
              stroke={emotion === "sad" ? "#475569" : "#4338CA"}
              strokeWidth="2"
            />

            {/* Main Body */}
            <rect
              x="22"
              y="20"
              width="56"
              height="62"
              rx="28"
              fill={emotion === "sad" ? "#cbd5e1" : emotion === "happy" ? "#10b981" : "#4f46e5"}
              stroke={emotion === "sad" ? "#64748b" : emotion === "happy" ? "#047857" : "#3730a3"}
              strokeWidth="3.5"
            />

            {/* Belly Tummy */}
            <ellipse
              cx="50"
              cy="58"
              rx="20"
              ry="18"
              fill="#FFFFFF"
              stroke={emotion === "sad" ? "#cbd5e1" : emotion === "happy" ? "#a7f3d0" : "#c7d2fe"}
              strokeWidth="1.5"
            />
            {/* Belly scales/pattern */}
            <path d="M 42,52 Q 45,55 48,52 M 52,52 Q 55,55 58,52 M 45,60 Q 50,65 55,60" stroke="#818CF8" strokeWidth="1.5" strokeLinecap="round" />

            {/* Face Eyes Background (Owl mask) */}
            <ellipse cx="38" cy="38" rx="14" ry="14" fill="#FFFFFF" />
            <ellipse cx="62" cy="38" rx="14" ry="14" fill="#FFFFFF" />

            {/* Eyes logic */}
            {emotion === "happy" ? (
              <>
                {/* Cheerful eyes ^^ */}
                <path d="M 30,38 Q 38,30 44,38" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <path d="M 56,38 Q 62,30 70,38" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </>
            ) : emotion === "sad" ? (
              <>
                {/* Sad crying eyes */}
                <path d="M 30,34 Q 38,40 44,34" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M 56,34 Q 62,40 70,34" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                {/* Teardrops */}
                <circle cx="36" cy="46" r="3" fill="#3B82F6" className="animate-pulse" />
                <path d="M 36,43 L 33,46 L 39,46 Z" fill="#3B82F6" />
                <circle cx="64" cy="46" r="3" fill="#3B82F6" className="animate-pulse" />
                <path d="M 64,43 L 61,46 L 67,46 Z" fill="#3B82F6" />
              </>
            ) : emotion === "confused" ? (
              <>
                {/* Confused/dizzy eyes (X X or spiral) */}
                <path d="M 32,32 L 44,44 M 44,32 L 32,44" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
                <path d="M 56,32 L 68,44 M 68,32 L 56,44" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : (
              <>
                {/* Regular normal pupils */}
                <circle cx="38" cy="38" r="6" fill="#1E293B" />
                <circle cx="62" cy="38" r="6" fill="#1E293B" />
                {/* Eye glint */}
                <circle cx="36" cy="36" r="2.2" fill="#FFFFFF" />
                <circle cx="60" cy="36" r="2.2" fill="#FFFFFF" />
              </>
            )}

            {/* Blush cheeks */}
            {features.blush && (
              <>
                <ellipse cx="28" cy="46" rx="4" ry="2" fill="#F87171" opacity="0.6" />
                <ellipse cx="72" cy="46" rx="4" ry="2" fill="#F87171" opacity="0.6" />
              </>
            )}

            {/* Beak */}
            <polygon points="50,42 44,48 56,48" fill="#F59E0B" />
            <polygon points="50,52 44,48 56,48" fill="#D97706" />

            {/* Cute Scholar Cap */}
            <path d="M 50,14 L 74,21 L 50,28 L 26,21 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="44" y="24" width="12" height="5" fill="#334155" />
            <path d="M 70,21 L 71,32 L 73,32 L 70,21" fill="#FBBF24" />
          </svg>
        </div>
      </div>

      {/* Bubble Speech */}
      <div className="flex-1 relative bg-white border-2 border-slate-100 rounded-2xl p-4 md:p-5 text-slate-700 shadow-sm leading-relaxed">
        {/* Left pointing arrow (triangle) for desktop */}
        <div className="hidden md:block absolute top-1/2 -left-[10px] transform -translate-y-1/2 w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[10px] border-r-white"></div>
        {/* Top pointing arrow for mobile */}
        <div className="block md:hidden absolute -top-[10px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[10px] border-b-white"></div>

        <p className="font-semibold text-slate-800 text-sm md:text-base flex items-center gap-1.5">
          <span>{emotion === "happy" ? "Owlbert Sang Master! 🎓🌟" : emotion === "thinking" ? "Owlbert lagi analisis... 🤔🧠" : "Owlbert Cerdas 🦉✨"}</span>
        </p>
        <p className="mt-1 text-xs md:text-sm text-slate-600 font-medium">
          {bubbleText || "Halo mahasiswa super! Siap belajar interaktif dan ngumpulin ratusan XP hari ini? Yuk, paste bahan kuliahmu atau pilih materi preset keren di bawah!"}
        </p>
      </div>
    </div>
  );
};
