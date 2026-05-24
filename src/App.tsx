import React, { useState, useEffect, useRef } from "react";
import { PresetCards } from "./components/PresetCards";
import { MascotBubble, MascotEmotion } from "./components/MascotBubble";
import { Leaderboard } from "./components/Leaderboard";
import { PresetMaterial } from "./data/presets";
import { HistoryItem, MateriResponse, UserStats, QuizQuestion } from "./types";
import {
  Award,
  BookOpen,
  Sparkles,
  Check,
  Zap,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Trophy,
  Volume2,
  FileText,
  Play,
  History,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Book,
  PenTool,
  Send,
  HelpCircle,
} from "lucide-react";

import {
  playSuccessSound,
  playFailSound,
  playTriumphSound,
  playBubbleSound,
} from "./utils/sound";

const AVATARS = [
  { char: "🎓", label: "Si Ambis 4.0", role: "Penguasa Indeks Prestasi" },
  { char: "⏱️", label: "Si SKS H-1 Jam", role: "Pemuja Kafein & Deadline" },
  { char: "🏖️", label: "Si Santai Tapi Lulus", role: "Pencari IPK Pas-pasan" },
  { char: "🧠", label: "Si Teoretis Ulung", role: "Pengkritik Slide Kuliah" },
  { char: "💼", label: "Si Double Degree", role: "Pecakar CV Eksklusif" },
];

export default function App() {
  // Load initial player stats
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("study_quizz_user_stats");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore fallback
      }
    }
    return {
      username: "Mahasiswa Super",
      avatar: "🎓",
      role: "Si Ambis 4.0",
      totalXP: 320,
      level: 1,
      streak: 2,
    };
  });

  // Save stats when changes occur
  useEffect(() => {
    localStorage.setItem("study_quizz_user_stats", JSON.stringify(userStats));
  }, [userStats]);

  // Read study notes history
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem("study_quizz_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore fallback
      }
    }
    return [];
  });

  // Save history on changes
  useEffect(() => {
    localStorage.setItem("study_quizz_history", JSON.stringify(history));
  }, [history]);

  // Screen level states
  const [inputText, setInputText] = useState("");
  const [inputTitle, setInputTitle] = useState("");
  const [selectedPresetTitle, setSelectedPresetTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rawError, setRawError] = useState<string | null>(null);

  // Active Lesson & Quiz States
  const [currentStep, setCurrentStep] = useState<"setup" | "reading" | "quiz" | "result">("setup");
  const [processedMateri, setProcessedMateri] = useState<MateriResponse | null>(null);
  const [historyViewerItem, setHistoryViewerItem] = useState<HistoryItem | null>(null);

  // User input "LANJUT" or prompt
  const [typedCommand, setTypedCommand] = useState("");
  const [commandFeedback, setCommandFeedback] = useState("");

  // Mascot controller state
  const [mascotEmotion, setMascotEmotion] = useState<MascotEmotion>("idle");
  const [mascotSpeech, setMascotSpeech] = useState<string>("");

  // Quiz active states
  const [quizIndex, setQuizIndex] = useState(0);
  const [chosenOption, setChosenOption] = useState<"A" | "B" | "C" | "D" | null>(null);
  const [hasCheckedAnswer, setHasCheckedAnswer] = useState(false);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]); // logs chosen options (A,B,C,D)

  // File drag & drop references
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Show a lovely popup status message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Preset material select handler
  const handleSelectPreset = (material: PresetMaterial) => {
    playBubbleSound();
    setInputText(material.text);
    setInputTitle(material.title);
    setSelectedPresetTitle(material.title);
    setMascotEmotion("idle");
    setMascotSpeech(
      `Wah, kamu milih materi keren "${material.title}"! Cocok banget buat asah otak. Yuk, langsung klik 'Proses Materi AI' buat ngerangkum & bikin kuis serunya!`
    );
  };

  // Custom User Profile updates
  const handleUpdateUsername = (name: string) => {
    if (name.trim()) {
      setUserStats((prev) => ({ ...prev, username: name }));
    }
  };

  const handleSelectAvatar = (avatarChar: string, label: string, role: string) => {
    playBubbleSound();
    setUserStats((prev) => ({
      ...prev,
      avatar: avatarChar,
      role: label,
    }));
    setMascotSpeech(`Keren! Karakter kamu berubah jadi "${label}" - ${role}. Yuk kita taklukkan kuliah hari ini! 🚀`);
  };

  // Document and Text file parser
  const handleFileUpload = async (file: File) => {
    if (!file) return;

    const fileNameLower = file.name.toLowerCase();
    const isTextFile = fileNameLower.endsWith(".txt") || fileNameLower.endsWith(".md");
    const isDocFile =
      fileNameLower.endsWith(".pdf") ||
      fileNameLower.endsWith(".docx") ||
      fileNameLower.endsWith(".doc") ||
      fileNameLower.endsWith(".xlsx") ||
      fileNameLower.endsWith(".xls") ||
      fileNameLower.endsWith(".pptx") ||
      fileNameLower.endsWith(".ppt");

    if (!isTextFile && !isDocFile) {
      setMascotEmotion("confused");
      setMascotSpeech(
        "Waduh! Sori banget, format file kamu nggak dikenal nih. StudyQuizz saat ini bisa membaca file teks (.txt, .md), PDF (.pdf), Word (.docx), Excel (.xlsx), atau PowerPoint (.pptx)!"
      );
      triggerToast("File tidak didukung! Gunakan .txt, .pdf, .docx, .xlsx, atau .pptx");
      return;
    }

    if (isTextFile) {
      // Handle plain text files locally (instant)
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          playBubbleSound();
          setInputText(text);
          const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
          setInputTitle(nameWithoutExt);
          setSelectedPresetTitle("");
          setMascotEmotion("happy");
          setMascotSpeech(
            `Mantap! Dokumen "${file.name}" berhasil diunggah dengan aman. Siap diolah bertenaga AI? Klik tombol di bawah!`
          );
          triggerToast("File berhasil diunggah!");
        }
      };
      reader.readAsText(file);
    } else {
      // Handle other documents via server API
      setMascotEmotion("thinking");
      setMascotSpeech(`Sip! Owlbert sedang membongkar dan mengekstrak materi dari file "${file.name}"... Mohon ditunggu ya! 🔍`);
      setIsLoading(true);

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const dataUrl = e.target?.result as string;
          const base64Data = dataUrl.split(",")[1];

          const response = await fetch("/api/parse-document", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              base64Data,
              filename: file.name,
            }),
          });

          const data = await response.json();
          setIsLoading(false);

          if (data.status === "success" && data.text) {
            playBubbleSound();
            setInputText(data.text);
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
            setInputTitle(nameWithoutExt);
            setSelectedPresetTitle("");
            setMascotEmotion("happy");
            setMascotSpeech(
              `Wow! Berhasil mengekstrak teks dari "${file.name}" sebanyak ${data.text.length} karakter. Rangkuman instan siap diproses, klik tombol di bawah! 🚀✨`
            );
            triggerToast("File berhasil diparsing!");
          } else {
            setMascotEmotion("confused");
            setMascotSpeech(
              data.message || "Aduh, gagal membaca dokumen tersebut. Pastikan file tidak terkunci password atau rusak ya! 😿"
            );
            triggerToast("Gagal memproses file!");
          }
        } catch (apiErr) {
          console.error("Parse file API error:", apiErr);
          setIsLoading(false);
          setMascotEmotion("confused");
          setMascotSpeech("Koneksi gagal saat mengunggah file. Silakan periksa jaringanmu dan coba lagi ya! 🔌");
          triggerToast("Koneksi gagal!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Main submission handler - Calls Express Server endpoint /api/process-material
  const handleProcessMaterial = async () => {
    if (!inputText.trim()) {
      setMascotEmotion("confused");
      setMascotSpeech("Koreksi dikit dong, kamu belum masukin teks materinya nih. Paste teks atau pilih preset dulu.");
      return;
    }

    setIsLoading(true);
    setRawError(null);
    setMascotEmotion("thinking");
    setMascotSpeech(
      "Sip! Owlbert sedang membaca, ngerangkum, dan nge-rangkai 5 soal kuis super seru buat kamu. Tunggu sebentar ya..."
    );

    try {
      const response = await fetch("/api/process-material", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputText,
          title: inputTitle || "Bab Pelajaran Kuliah",
        }),
      });

      const data: MateriResponse = await response.json();

      if (data.status === "error" || !response.ok) {
        setRawError(data.message || "Waduh, gagal memproses materi.");
        setMascotEmotion("confused");
        setMascotSpeech(
          data.message ||
            "Sori ya, materi terpaksa ditiadakan karena di luar ruang lingkup akademis. Silahkan coba yang lain!"
        );
        setIsLoading(false);
        return;
      }

      // Success
      setProcessedMateri(data);
      setCurrentStep("reading");
      setMascotEmotion("happy");
      setMascotSpeech(
        `Berhasil Rangkum! "${
          data.materi_judul || "Materi Kuliah"
        }" udah siap. Baca dulu poin-poin penting di bawah secara santai. Kalau sudah kelar, sampaikan ke aku buat mulai kuisnya!`
      );
      playSuccessSound();

    } catch (err: any) {
      console.error(err);
      setRawError("Gagal terkoneksi ke server AI. Harap cek koneksi Anda!");
      setMascotEmotion("confused");
      setMascotSpeech("Eh, ada gangguan sinyal internet nih pas mau hubungin server AI. Tolong diulangi ya!");
    } finally {
      setIsLoading(false);
    }
  };

  // LANJUT action trigger (either typed or clicked)
  const handleProceedToQuiz = () => {
    if (!processedMateri || !processedMateri.kuis || processedMateri.kuis.length === 0) return;

    playSuccessSound();
    setTypedCommand("");
    setCommandFeedback("");
    setCurrentStep("quiz");
    setQuizIndex(0);
    setChosenOption(null);
    setHasCheckedAnswer(false);
    setQuizCorrectCount(0);
    setUserAnswers([]);
    setMascotEmotion("idle");
    setMascotSpeech(
      "Pertanyaan pertama dimulai! Baca soalnya baik-baik, jangan tegang, tunjukkan skill murnimu! 🔥"
    );
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCommand = typedCommand.trim().toUpperCase();

    if (cleanCommand === "LANJUT") {
      handleProceedToQuiz();
    } else {
      playFailSound();
      setCommandFeedback(
        `Waduh, kata kunci "${typedCommand}" kurang cocok. Silakan ketik 'LANJUT' (huruf besar atau kecil bebas) untuk memulai kuisnya!`
      );
    }
  };

  // User selects an option inside the quiz
  const handleSelectOption = (opt: "A" | "B" | "C" | "D") => {
    if (hasCheckedAnswer) return; // cannot change after check
    playBubbleSound();
    setChosenOption(opt);
  };

  // Check chosen option progress
  const handleCheckAnswer = () => {
    if (!chosenOption || !processedMateri?.kuis) return;

    const currentQuiz = processedMateri.kuis[quizIndex];
    const isCorrect = chosenOption === currentQuiz.jawaban_benar;

    setHasCheckedAnswer(true);
    setUserAnswers((prev) => [...prev, chosenOption]);

    if (isCorrect) {
      playSuccessSound();
      setQuizCorrectCount((prev) => prev + 1);
      setMascotEmotion("happy");
      setMascotSpeech(currentQuiz.feedback_benar);
    } else {
      playFailSound();
      setMascotEmotion("sad");
      setMascotSpeech(currentQuiz.feedback_salah);
    }
  };

  // Next question logic inside the quiz
  const handleNextQuizQuestion = () => {
    if (!processedMateri?.kuis) return;

    if (quizIndex < processedMateri.kuis.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setChosenOption(null);
      setHasCheckedAnswer(false);
      setMascotEmotion("idle");
      setMascotSpeech("Pertanyaan selanjutnya! Tetap fokus ya, masa depan cerah menantimu!");
    } else {
      // Finished all 5 quiz questions
      handleFinishQuiz();
    }
  };

  // Complete and log high score
  const handleFinishQuiz = () => {
    if (!processedMateri) return;

    playTriumphSound();
    setCurrentStep("result");

    const xpEarned = quizCorrectCount * 100;
    const newTotalXP = userStats.totalXP + xpEarned;

    // Level progression logic: 1 level per 400 XP
    const newLevel = Math.max(userStats.level, Math.floor(newTotalXP / 400) + 1);
    const levelUpBonus = newLevel > userStats.level;

    setUserStats((prev) => ({
      ...prev,
      totalXP: newTotalXP,
      level: newLevel,
      streak: prev.streak + 1,
    }));

    // Add record to history log
    const historyItem: HistoryItem = {
      id: Date.now().toString(),
      judul: processedMateri.materi_judul || "Topik Kuliah",
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      score: quizCorrectCount,
      data: processedMateri,
    };

    setHistory((prev) => [historyItem, ...prev]);

    setMascotEmotion("happy");
    setMascotSpeech(
      `Luar biasa! Kamu menyelesaikan kuis dengan skor akhir ${quizCorrectCount}/5. Kamu mengantongi +${xpEarned} XP! ${
        levelUpBonus ? "🎉 GILA, KAMU LEVEL UP KE LEVEL " + newLevel + "!" : "Pertahankan prestasimu ya!"
      }`
    );
  };

  // Load back a lesson from history list
  const handleLoadHistory = (item: HistoryItem) => {
    playSuccessSound();
    setProcessedMateri(item.data);
    setCurrentStep("reading");
    setMascotEmotion("happy");
    setMascotSpeech(
      `Memuat kembali rangkuman "${item.judul}". Yuk mampir baca-baca ulang, lalu ketik 'LANJUT' untuk kuis penyegaran!`
    );
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-slate-800 font-sans pb-16 transition-all">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-indigo-900/95 border-2 border-indigo-500 text-white px-6 py-3.5 rounded-2xl shadow-xl z-50 flex items-center gap-2.5 font-bold animate-bounce text-sm max-w-sm">
          <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Gamified header */}
      <header className="sticky top-0 bg-white border-b-[3px] border-[#E5E7EB] z-40 h-[72px] px-4 md:px-8 flex items-center shadow-xs">
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo brand / Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center text-white font-extrabold text-2xl select-none shadow-xs">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-[#10B981] leading-tight select-none">
                  StudyQuizz <span className="text-emerald-700">AI</span>
                </h1>
                <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-black animate-pulse">
                  DUOLINGO MODE 🎮
                </span>
              </div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Geometric Balance Theme
              </p>
            </div>
          </div>

          {/* User gamified stats widget */}
          <div className="flex items-center flex-wrap gap-3 md:gap-5 bg-[#F9FAFB] p-1 px-2 rounded-2xl border-2 border-[#E5E7EB]">
            {/* Username edits */}
            <div className="flex items-center gap-2 px-1 py-1">
              <span className="text-xl" role="img" aria-label="character-avatar">
                {userStats.avatar}
              </span>
              <div>
                <input
                  type="text"
                  value={userStats.username}
                  onChange={(e) => handleUpdateUsername(e.target.value)}
                  className="font-bold text-xs text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none w-28 text-center md:text-left"
                  title="Klik untuk ganti namamu!"
                />
                <p className="text-[10px] text-slate-400 font-bold leading-none">{userStats.role}</p>
              </div>
            </div>

            {/* Level indicator */}
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-xl shadow-2xs border border-[#E5E7EB]">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                {userStats.level}
              </span>
              <div>
                <p className="text-[9px] text-slate-400 uppercase font-black tracking-wider leading-none">Level</p>
                <p className="text-xs font-black text-slate-800 leading-tight">Master</p>
              </div>
            </div>

            {/* XP progress bar */}
            <div className="hidden sm:block w-28 bg-slate-200 h-2.5 rounded-full overflow-hidden relative">
              <div
                className="bg-[#10B981] h-full rounded-full transition-all duration-500"
                style={{ width: `${(userStats.totalXP % 400) / 4}%` }}
              ></div>
              <span className="absolute inset-0 text-[8px] font-black text-slate-700 flex items-center justify-center">
                {userStats.totalXP % 400} / 400 XP
              </span>
            </div>

            {/* Streak count */}
            <div className="flex items-center gap-1.5 px-2 bg-amber-50 text-amber-700 rounded-xl py-1">
              <span style={{ color: '#F59E0B' }}>🔥</span>
              <div>
                <p className="text-[9px] text-amber-500 font-black leading-none">STREAK</p>
                <p className="text-xs font-extrabold text-[#4B5563] leading-tight">{userStats.streak} Hari</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Main Game / Interactive Panels (8-span) */}
        <section className="lg:col-span-8 space-y-8">
          {/* Always display Mascot Head & Bubbled Speech at the top of content */}
          <MascotBubble emotion={mascotEmotion} bubbleText={mascotSpeech} />

          {/* STEP 1: SETUP PANEL */}
          {currentStep === "setup" && (
            <div className="space-y-6">
              {/* Persona Avatar Selector */}
              <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-[28px] shadow-sm">
                <h3 className="font-extrabold text-slate-800 text-sm mb-3.5 flex items-center gap-1.5">
                  <span className="text-lg">🦸‍♂️</span> Pilih Karakter Belajarmu:
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {AVATARS.map((av) => (
                    <button
                      key={av.label}
                      type="button"
                      onClick={() => handleSelectAvatar(av.char, av.label, av.role)}
                      className={`p-3 rounded-2xl border-2 text-center transition-all duration-300 group flex flex-col items-center hover:shadow-xs ${
                        userStats.avatar === av.char
                          ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/10"
                          : "border-slate-100 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">{av.char}</span>
                      <h4 className="font-bold text-xs text-slate-800">{av.label}</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5 line-clamp-1">{av.role}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main paste material & document uploader */}
              <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-[28px] shadow-sm">
                <h3 className="font-black text-slate-800 text-lg mb-1 flex items-center gap-2">
                  <PenTool className="w-5 h-5 text-[#10B981]" />
                  <span>Masukkan Dokumen Kuliah / Bab Buku</span>
                </h3>
                <p className="text-xs text-slate-400 font-semibold mb-4">
                  Salin materi kuliahmu di bawah atau tarik file (PDF, Word, Excel, PowerPoint, TXT) ke sini! 📚
                </p>

                {/* Optional Title input */}
                <div className="mb-4">
                  <label htmlFor="materi-title" className="block text-xs font-bold text-slate-500 mb-1.5">
                    Judul Bab / Materi Kuliah (Opsional):
                  </label>
                  <input
                    id="materi-title"
                    type="text"
                    value={inputTitle}
                    onChange={(e) => setInputTitle(e.target.value)}
                    placeholder="Bila dikosongkan, AI kami akan menganalisis judul terbaik..."
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 px-4 text-sm font-semibold focus:outline-none focus:bg-white focus:border-indigo-500 transition-all text-slate-700"
                  />
                </div>

                {/* Paste Text & Drag Drop Container */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-2xl p-4 transition-all duration-300 ${
                    isDragging
                      ? "border-emerald-500 bg-emerald-50/40"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <label htmlFor="materi-text" className="sr-only">Teks Materi Kuliah</label>
                  <textarea
                    id="materi-text"
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      setSelectedPresetTitle("");
                    }}
                    placeholder="Contoh: Protokol jaringan adalah aturan yang mengatur pengiriman data... (Min 50 kata atau cukup unggah dokumenmu!)"
                    rows={10}
                    className="w-full bg-transparent border-0 resize-none text-slate-700 text-sm focus:outline-none font-medium leading-relaxed"
                  ></textarea>

                  {/* Drag drop alert / manual selection trigger */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
                    <span className="font-medium">
                      {inputText ? `Jumlah karakter: ${inputText.length}` : "Tarik-ulur (drag & drop) file PDF, Word, Excel, PPT, atau TXT di atas"}
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-emerald-700 font-bold hover:text-emerald-800 flex items-center gap-1.5 cursor-pointer bg-emerald-100 hover:bg-emerald-100/80 px-4 py-2 rounded-xl transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Unggah PDF / Word / Excel / PPT / TXT</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
                      accept=".txt,.md,.pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt"
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Submit actions */}
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-400 font-medium">
                    ⚡ Didukung penuh oleh model cerdas <strong>gemini-3.5-flash</strong>
                  </div>

                  <button
                    type="button"
                    onClick={handleProcessMaterial}
                    disabled={isLoading || !inputText.trim()}
                    className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-white shadow-md flex items-center justify-center gap-2 transform active:scale-95 transition-all text-sm cursor-pointer ${
                      isLoading || !inputText.trim()
                        ? "bg-slate-300 cursor-not-allowed shadow-none"
                        : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg"
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Menganalisis Materi...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 fill-white" />
                        <span>Proses Materi AI ✨</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Academic Restriction Note */}
                <div className="mt-4 p-3 bg-red-50 text-red-700 border border-red-100 text-[11px] leading-relaxed font-bold rounded-xl flex gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    INGAT: StudyQuizz AI tunduk pada batasan akademik. Dokumen tidak valid seperti lirik lagu, resep masakan, cerpen fiksi murni, atau berita gosip akan kami tolak otomatis demi integritas belajar kamu ya!
                  </span>
                </div>
              </div>

              {/* Preset suggestion list */}
              <PresetCards onSelect={handleSelectPreset} selectedTitle={selectedPresetTitle} />
            </div>
          )}

          {/* STEP 2: SUMMARY VIEW (THE READING CHAPTER) */}
          {currentStep === "reading" && processedMateri && (
            <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-[28px] shadow-sm space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b-2 border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="inline-block px-3 py-1 bg-[#DBEAFE] text-[#1E40AF] rounded-full text-[12px] font-bold uppercase tracking-wider">
                      Materi Kuliah
                    </span>
                    <h2 className="text-xl font-black text-slate-800 mt-1">
                      {processedMateri.materi_judul || "Hasil Kupas Tuntas"}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playBubbleSound();
                    setCurrentStep("setup");
                    setMascotEmotion("idle");
                    setMascotSpeech("Kembali ke menu beranda, kamu bisa olah materi kuliah baru lainnya!");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali</span>
                </button>
              </div>

              {/* Summarized core list */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none">
                  Poin-Poin Penting Kuliah:
                </h3>

                <div className="space-y-3.5 mt-2">
                  {processedMateri.ringkasan?.map((poin, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F9FAFB] p-4 rounded-2xl border-l-[4px] border-[#10B981] flex items-start gap-3 hover:translate-x-1.5 transition-transform duration-300"
                    >
                      <span className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      {/* Safety render HTML nodes for bold terms, fallback to standard string */}
                      <p
                        className="text-sm text-slate-700 leading-relaxed font-semibold animate-fade-in"
                        dangerouslySetInnerHTML={{ __html: poin }}
                      ></p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive console to type "LANJUT" or press start */}
              <div className="bg-indigo-900 text-white rounded-2xl p-6 shadow-md border-2 border-indigo-700 space-y-4">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <h4 className="font-extrabold text-sm tracking-wide">STUDYCON CONSOLE</h4>
                </div>
                <p className="text-xs text-indigo-200 leading-relaxed">
                  {processedMateri.instruksi_lanjut ||
                    "Ketik 'LANJUT' pada kolom input di bawah atau langsung saja klik tombol mulai di kanan untuk menantang asupan ilmumu!"}
                </p>

                <form onSubmit={handleCommandSubmit} className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative w-full">
                    <input
                      type="text"
                      value={typedCommand}
                      onChange={(e) => {
                        setTypedCommand(e.target.value);
                        setCommandFeedback("");
                      }}
                      placeholder="Ketik 'LANJUT' disini..."
                      className="w-full bg-indigo-950 text-white border-2 border-indigo-500/50 placeholder:text-indigo-400 rounded-xl px-4 py-3 text-sm font-black uppercase tracking-wider focus:outline-none focus:border-amber-400 transition-all"
                    />
                    {commandFeedback && (
                      <p className="text-[11px] text-amber-300 mt-1 font-bold">{commandFeedback}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs tracking-wider uppercase whitespace-nowrap active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim Command</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleProceedToQuiz}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs tracking-wider uppercase whitespace-nowrap active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Mulai Kuis 🚀</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* STEP 3: ACTIVE PLAYING QUIZ (QUIZIZZ VIBE) */}
          {currentStep === "quiz" && processedMateri && processedMateri.kuis && (
            <div className="space-y-6">
              {/* Question card container (Deep Violet Royal Box) */}
              <div className="bg-[#6D28D9] rounded-[32px] p-8 md:p-10 shadow-[0_10px_25px_-5px_rgba(109,40,217,0.3)] relative overflow-hidden flex flex-col min-h-[420px]">
                {/* Translucent Backdrop overlay */}
                <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,transparent_70%)] rounded-full translate-x-[100px] -translate-y-[100px] pointer-events-none"></div>

                {/* Score count header */}
                <div className="flex items-center justify-between pb-6 border-b border-white/10 z-10 relative">
                  <span className="bg-white/20 px-3.5 py-1.5 rounded-full text-white font-semibold text-[14px] select-none">
                    Pertanyaan {quizIndex + 1} dari {processedMateri.kuis.length}
                  </span>
                  <div className="flex items-center gap-2 bg-white/20 text-white px-3.5 py-1.5 rounded-full text-xs font-bold leading-none select-none">
                    <Award className="w-4 h-4 text-emerald-300" />
                    <span>XP: {quizCorrectCount * 100}</span>
                  </div>
                </div>

                {/* Question progress thin bar */}
                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden mt-6 mb-6 z-10 relative border border-white/10">
                  <div
                    className="bg-[#10B981] h-full rounded-full transition-all duration-300"
                    style={{ width: `${((quizIndex + 1) / processedMateri.kuis.length) * 100}%` }}
                  ></div>
                </div>

                {/* The main question text (stunning displayed typography) */}
                <blockquote className="text-white text-2xl md:text-3xl font-bold leading-snug md:leading-normal py-6 z-10 relative">
                  {processedMateri.kuis[quizIndex].soal}
                </blockquote>

                {/* Backdrop design decoration */}
                <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-white/5 rounded-full -z-0"></div>
                <div className="absolute -top-10 -left-10 w-28 h-28 bg-white/5 rounded-full -z-0"></div>

                {/* Bottom Tip inside the Purple layout */}
                <footer className="mt-auto bg-black/20 p-4 rounded-2xl flex items-center justify-between text-white font-semibold text-xs z-10 relative">
                  <div>
                    💡 <span className="opacity-90 font-normal ml-1">Tips: Cek kembali ringkasan materi jika ragu ya!</span>
                  </div>
                  <div>Skor Kamu: <span className="text-[#10B981] font-extrabold">+{quizCorrectCount * 100}</span></div>
                </footer>
              </div>

              {/* Quiz choice list (four large styled white buttons - geometric balance) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {["A", "B", "C", "D"].map((letter) => {
                  const labelValue = processedMateri.kuis![quizIndex].pilihan[letter];
                  const isSelected = chosenOption === letter;

                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleSelectOption(letter as any)}
                      disabled={hasCheckedAnswer}
                      className={`text-left p-5 md:p-6 rounded-[20px] bg-white border-b-[4px] border-slate-200 relative overflow-hidden transition-all flex items-center gap-4 ${
                        hasCheckedAnswer ? "cursor-not-allowed opacity-85" : "cursor-pointer hover:border-slate-300 hover:translate-y-[2px]"
                      } ${isSelected ? "ring-4 ring-[#10B981]/60 border-[#10B981]" : ""}`}
                    >
                      {/* Badge letter */}
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-[18px] text-white flex-shrink-0 shadow-2xs ${
                        letter === "A" ? "bg-[#3B82F6]" :
                        letter === "B" ? "bg-[#10B981]" :
                        letter === "C" ? "bg-[#F59E0B]" :
                        "bg-[#EF4444]"
                      }`}>
                        {letter}
                      </span>

                      {/* Content body */}
                      <span className="text-[18px] font-bold text-[#1F2937] leading-normal pr-4">
                        {labelValue}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Submission panel for checking keys */}
              <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-5 shadow-sm flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-indigo-500 animate-pulse" />
                  <span className="text-xs text-slate-500 font-bold">
                    Pilih opsi di atas lalu klik "Periksa Jawaban" untuk mengumpulkan XP.
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {!hasCheckedAnswer ? (
                    <button
                      type="button"
                      onClick={handleCheckAnswer}
                      disabled={!chosenOption}
                      className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-black text-white text-sm shadow-sm active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                        !chosenOption
                          ? "bg-slate-300 cursor-not-allowed text-slate-400 shadow-none"
                          : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-md"
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>Periksa Jawaban ✔️</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextQuizQuestion}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-black text-white text-sm bg-emerald-600 hover:bg-emerald-700 shadow-sm hover:shadow-md active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>{quizIndex < processedMateri.kuis.length - 1 ? "Soal Berikutnya" : "Lihat Hasil Kuis"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: RESULT SCREEN */}
          {currentStep === "result" && processedMateri && (
            <div className="bg-white rounded-3xl border-2 border-slate-100 p-6 md:p-8 shadow-sm space-y-8">
              {/* Giant triumph header */}
              <div className="text-center space-y-3 py-6 bg-gradient-to-b from-indigo-50/40 to-transparent rounded-3xl border border-indigo-50">
                <span className="text-5xl inline-block animate-bounce mb-2">🏆</span>
                <span className="text-[10px] bg-indigo-100 text-indigo-800 font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
                  KOMPLET KUIS!
                </span>
                <h2 className="text-2xl font-black text-slate-800">
                  Kerja Bagus, Ambisius Terpuji!
                </h2>
                <p className="text-xs text-slate-500 font-semibold px-4 max-w-lg mx-auto leading-relaxed">
                  Kamu berhasil merampungkan kuis materi <strong>"{processedMateri.materi_judul}"</strong>. Otak kamu terbukti menyerap nutrisi ilmiah secara signifikan!
                </p>
              </div>

              {/* Point cards / statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Akurasi Jawaban</p>
                  <p className="text-3xl font-black text-indigo-600 mt-1">{quizCorrectCount} / 5</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-bold">Total Benar</p>
                </div>

                <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl">
                  <p className="text-[10px] text-amber-500 font-black uppercase tracking-wider">XP Terkumpul</p>
                  <p className="text-3xl font-black text-amber-600 mt-1">+{quizCorrectCount * 100}</p>
                  <p className="text-[11px] text-amber-500 mt-0.5 font-bold">Bonus Ambis Berhasil</p>
                </div>

                <div className="p-4 bg-emerald-50 border-2 border-emerald-200 rounded-2xl">
                  <p className="text-[10px] text-emerald-500 font-black uppercase tracking-wider">Level Saat Ini</p>
                  <p className="text-3xl font-black text-emerald-600 mt-1">{userStats.level}</p>
                  <p className="text-[11px] text-emerald-500 mt-0.5 font-bold">Progress Kuat</p>
                </div>
              </div>

              {/* Detailed review panel */}
              <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Book className="w-4 h-4 text-indigo-500" />
                  <span>Kilas Balik Evaluasi & Solusi:</span>
                </h3>

                <div className="space-y-4">
                  {processedMateri.kuis?.map((quiz, idx) => {
                    const chosen = userAnswers[idx];
                    const isCorrect = chosen === quiz.jawaban_benar;

                    return (
                      <div
                        key={quiz.id}
                        className={`p-4 rounded-2xl border-2 bg-slate-50/30 ${
                          isCorrect ? "border-emerald-200" : "border-rose-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="font-extrabold text-sm text-slate-800">
                            {idx + 1}. {quiz.soal}
                          </h4>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                              isCorrect
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {isCorrect ? "BENAR" : "SALAH"}
                          </span>
                        </div>

                        {/* List choice in review details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3.5 text-xs">
                          {["A", "B", "C", "D"].map((letter) => {
                            const isCorrectAns = letter === quiz.jawaban_benar;
                            const isChosenAns = letter === chosen;

                            let borderBg = "border-slate-100 bg-white text-slate-700";
                            if (isCorrectAns) {
                              borderBg = "border-emerald-500 bg-emerald-50 text-emerald-900 font-extrabold";
                            } else if (isChosenAns && !isCorrectAns) {
                              borderBg = "border-rose-500 bg-rose-50 text-rose-900 font-extrabold";
                            }

                            return (
                              <div key={letter} className={`p-2.5 rounded-xl border flex items-center gap-2 ${borderBg}`}>
                                <span className="font-black text-[10px]">{letter}</span>
                                <span>{quiz.pilihan[letter]}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation feedback */}
                        <p className="text-xs text-slate-500 mt-3 font-semibold leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                          <strong>Pembahasan: </strong>
                          {isCorrect ? quiz.feedback_benar : quiz.feedback_salah}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* End Screen actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    playBubbleSound();
                    setCurrentStep("setup");
                    setInputText("");
                    setInputTitle("");
                    setSelectedPresetTitle("");
                    setMascotEmotion("idle");
                    setMascotSpeech("Yoo! Cari materi kuliah atau buku teks apa lagi kita hari ini? Aku siap bantu!");
                  }}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border-2 border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-sm text-center cursor-pointer transition-colors"
                >
                  Belajar Materi Lain 📝
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      playSuccessSound();
                      setCurrentStep("reading");
                      setMascotEmotion("idle");
                      setMascotSpeech(
                        "Ulang kaji! Kuasai dengan mapan penjelasan di bawah ini biar skor kamu bisa makin joss!"
                      );
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-bold text-sm text-center cursor-pointer transition-colors"
                  >
                    Buka Rangkuman Lagi
                  </button>

                  <button
                    type="button"
                    onClick={handleProceedToQuiz}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm text-center cursor-pointer shadow-sm active:scale-95 transition-transform"
                  >
                    Ulangi Kuis 🚀
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Sidebar (4-span) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* User live stats info / progress tracker */}
          <div className="bg-indigo-950 text-white rounded-3xl p-6 shadow-sm border border-indigo-900 space-y-4">
            <h3 className="font-extrabold text-sm tracking-wider text-indigo-300 uppercase">PROGRESS MAHASISWA</h3>

            <div className="flex items-center gap-4">
              <span className="text-4xl" role="img" aria-label="profile-pic">
                {userStats.avatar}
              </span>
              <div>
                <h4 className="font-black text-base text-white">{userStats.username}</h4>
                <p className="text-xs text-indigo-300 font-medium">{userStats.role}</p>
              </div>
            </div>

            <div className="pt-2.5 space-y-2">
              <div className="flex justify-between text-xs font-bold text-indigo-200">
                <span>XP Kuli Perkuliahan</span>
                <span>{userStats.totalXP} XP</span>
              </div>
              <div className="w-full bg-indigo-900 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(userStats.totalXP % 400) / 4}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-indigo-300 text-right font-medium">
                Sisa {400 - (userStats.totalXP % 400)} XP lagi menuju Level {userStats.level + 1}!
              </p>
            </div>
          </div>

          {/* Leaderboard panel list */}
          <Leaderboard userXP={0} userStats={userStats} />

          {/* History / Archive box logs */}
          <div className="bg-white rounded-[24px] border-[3px] border-[#E5E7EB] p-[28px] shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-slate-800 text-sm">Riwayat Belajar Kamu ({history.length})</h3>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-3xl inline-block opacity-40 mb-2">📚</span>
                <p className="text-xs text-slate-400 font-semibold">Tabel riwayat masih hampa.</p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[190px] mx-auto leading-relaxed">
                  Selesaikan kuis pertamamu untuk mulai mencatat riwayat ambis di sini!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLoadHistory(item)}
                    className="w-full text-left p-3.5 rounded-xl border border-slate-100 hover:border-slate-300 hover:shadow-2xs bg-slate-50/50 flex items-center justify-between gap-3 transition-all group"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs text-slate-700 truncate group-hover:text-indigo-600 transition-colors">
                        {item.judul}
                      </h4>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5">{item.tanggal}</p>
                    </div>

                    <div className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-100">
                      <span className="text-xs font-black text-indigo-600">{item.score}/5</span>
                      {item.score >= 4 && <span className="text-[10px]" role="img" aria-label="badge">🎖️</span>}
                    </div>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    playFailSound();
                    localStorage.removeItem("study_quizz_history");
                    setHistory([]);
                    triggerToast("Riwayat belajar berhasil dibersihkan!");
                  }}
                  className="w-full text-center py-2 text-[10px] text-red-500 font-bold hover:underline"
                >
                  Hapus Semua Riwayat 🗑️
                </button>
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* Retro sound instructions helper */}
      <footer className="max-w-7xl mx-auto px-4 md:px-8 mt-12 text-center text-slate-400 text-xs">
        <p className="font-medium">
          Dibuat dengan cinta berpijak pada prinsip <strong>Duolingo & Quizizz</strong> untuk mahasiswa Indonesia 🇮🇩
        </p>
        <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-400">
          <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Suara retro diaktifkan! Aktifkan volume laptop/HP agar belajarmu makin seru! 🎧</span>
        </div>
      </footer>
    </div>
  );
}
