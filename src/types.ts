export interface QuizQuestion {
  id: number;
  soal: string;
  pilihan: {
    A: string;
    B: string;
    C: string;
    D: string;
    [key: string]: string;
  };
  jawaban_benar: string;
  feedback_benar: string;
  feedback_salah: string;
}

export interface MateriResponse {
  status: "success" | "error";
  materi_judul?: string;
  ringkasan?: string[];
  instruksi_lanjut?: string;
  kuis?: QuizQuestion[];
  message?: string;
}

export interface HistoryItem {
  id: string;
  judul: string;
  tanggal: string;
  score: number;
  data: MateriResponse;
}

export interface UserStats {
  username: string;
  avatar: string;
  role: string;
  totalXP: number;
  level: number;
  streak: number;
}
