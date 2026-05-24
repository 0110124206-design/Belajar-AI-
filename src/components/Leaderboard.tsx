import React from "react";
import { UserStats } from "../types";
import { Award, Trophy, Zap, Clock, Users } from "lucide-react";

interface LeaderboardProps {
  userXP: number;
  userStats: UserStats;
}

interface LeaderboardEntry {
  name: string;
  avatar: string;
  role: string;
  xp: number;
  isUser?: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ userXP, userStats }) => {
  // Mock leaderboard with fun student styles
  const baseEntries: LeaderboardEntry[] = [
    { name: "Budi Ambis IPK 4.0 👓", avatar: "👨‍🏫", role: "Si Dewa Kuis", xp: 1450 },
    { name: "Siti Kebut Semalam ⏱️", avatar: "👩‍💻", role: "Pecinta Kafein", xp: 1120 },
    { name: "Rina Catatan Lengkap 📝", avatar: "👩‍🎓", role: "Master Rangkuman", xp: 950 },
    { name: "Rian Titip Absen 🕶️", avatar: "🙋‍♂️", role: "Tobat Demi Nilai", xp: 520 },
    { name: "Andi Santai Tapi Lulus 🏖️", avatar: "🧑‍💻", role: "Skeptis Akademis", xp: 380 },
  ];

  // Add the live user details into the list and sort them
  const allEntries: LeaderboardEntry[] = [
    ...baseEntries,
    {
      name: `${userStats.username} (Kamu) ${userStats.avatar}`,
      avatar: userStats.avatar,
      role: userStats.role,
      xp: userStats.totalXP + userXP,
      isUser: true,
    }
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-[28px] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Papan Peringkat</h3>
            <p className="text-xs text-slate-500 font-medium">Liga Mahasiswa Ambis Nusantara 🇮🇩</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-xs font-bold">
          <Zap className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
          <span>Live Updates</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {allEntries.map((entry, index) => {
          const rank = index + 1;
          let rankColorClass = "text-slate-500 bg-slate-50";
          let borderClass = "border-slate-50/50";

          if (rank === 1) {
            rankColorClass = "text-amber-600 bg-amber-50 border-amber-200 border";
            borderClass = "border-amber-200/60 bg-gradient-to-r from-amber-50/20 to-transparent";
          } else if (rank === 2) {
            rankColorClass = "text-slate-600 bg-emerald-50 border-emerald-200 border";
          } else if (rank === 3) {
            rankColorClass = "text-orange-600 bg-orange-50 border-orange-200 border";
          }

          return (
            <div
              key={entry.name}
              className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all duration-300 ${
                entry.isUser
                  ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                  : `border-slate-100 ${borderClass}`
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Ranking number */}
                <span className={`w-7 h-7 flex items-center justify-center font-extrabold text-xs rounded-full ${rankColorClass}`}>
                  {rank}
                </span>

                {/* Avatar icon */}
                <span className="text-2xl" role="img" aria-label="avatar">
                  {entry.isUser ? userStats.avatar : entry.avatar}
                </span>

                {/* Name & Role details */}
                <div>
                  <h4 className={`text-sm font-extrabold ${entry.isUser ? "text-indigo-900" : "text-slate-700"}`}>
                    {entry.isUser ? `${userStats.username} (Kamu)` : entry.name}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
                    <span>{entry.role}</span>
                    <span className="text-[9px]">•</span>
                    <span className="text-indigo-500 font-semibold">Level {entry.isUser ? userStats.level : Math.max(1, Math.floor(entry.xp / 400))}</span>
                  </p>
                </div>
              </div>

              {/* Total points */}
              <div className="text-right">
                <span className={`text-sm font-black flex items-center gap-1 ${entry.isUser ? "text-indigo-600" : "text-slate-600"}`}>
                  {entry.xp} <span className="text-[10px] text-slate-400 font-normal">XP</span>
                </span>
                {entry.isUser && (
                  <span className="text-[9px] text-emerald-600 font-bold bg-emerald-100 px-1 rounded">Sekarang</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-indigo-500" />
          <span>6 Mahasiswa Aktif</span>
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Diperbarui 1 detik lalu</span>
        </span>
      </div>
    </div>
  );
};
