import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import os from "os";
import officeParser from "officeparser";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Initialize Gemini Client with standard headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Server-side endpoint to extract text from documents (PDF, Docx, Xlsx, Pptx)
app.post("/api/parse-document", async (req, res) => {
  try {
    const { base64Data, filename } = req.body;

    if (!base64Data || !filename) {
      return res.status(400).json({
        status: "error",
        message: "Aduh, data file atau nama file tidak lengkap nih! 🥺"
      });
    }

    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `studyquizz-${Date.now()}-${filename}`);

    const fileBuffer = Buffer.from(base64Data, "base64");
    await fs.promises.writeFile(tempFilePath, fileBuffer);

    let rawExtractedText: any = "";
    try {
      // Helper to handle both parseOfficePromise and parseOffice with callback seamlessly
      rawExtractedText = await new Promise<any>((resolve, reject) => {
        try {
          if (typeof (officeParser as any).parseOfficePromise === "function") {
            (officeParser as any).parseOfficePromise(tempFilePath)
              .then((data: any) => resolve(data))
              .catch((err: any) => reject(err));
          } else if (typeof (officeParser as any).parseOffice === "function") {
            (officeParser as any).parseOffice(tempFilePath, (data: any, err: any) => {
              if (err) {
                reject(err);
              } else {
                resolve(data);
              }
            });
          } else {
            reject(new Error("Metode parser office tidak ditemukan."));
          }
        } catch (e) {
          reject(e);
        }
      });
    } catch (parseError: any) {
      console.error("OfficeParser error:", parseError);
      
      if (fs.existsSync(tempFilePath)) {
        await fs.promises.unlink(tempFilePath).catch(() => {});
      }

      return res.status(500).json({
        status: "error",
        message: `Gagal membaca isi file: ${parseError.message || parseError || "Sori, format file tidak terbaca atau rusak."}`
      });
    }

    if (fs.existsSync(tempFilePath)) {
      await fs.promises.unlink(tempFilePath).catch(() => {});
    }

    // Konversi paksa ke string agar fungsi .trim() tidak error
    const extractedText: string = typeof rawExtractedText === "string"
      ? rawExtractedText
      : (rawExtractedText ? String(rawExtractedText) : "");

    const cleanText = extractedText.trim();

    if (!cleanText || cleanText.length === 0) {
      return res.status(400).json({
        status: "error",
        message: `Yah! File "${filename}" berhasil dibaca, tapi kami tidak menemukan teks penting di dalamnya. Coba file yang lain ya! 📚`
      });
    }

    return res.json({
      status: "success",
      text: cleanText
    });

  } catch (error: any) {
    console.error("Parse document API error:", error);
    return res.status(500).json({
      status: "error",
      message: `Ada kendala teknis saat memproses filemu: ${error.message || "Unknown error"}. Coba lagi ya! 🥺`
    });
  }
});

// Server-side API endpoint to process study material
app.post("/api/process-material", async (req, res) => {
  try {
    const { text, title } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Eitss, teks materinya kosong nih! Silakan masukkan materi kuliahmu dulu ya! 📚"
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        status: "error",
        message: "Sori banget, GEMINI_API_KEY belum dikonfigurasi di server. Silakan tambahkan kunci di menu Secrets."
      });
    }

    const prompt = `Silakan proses materi berikut dengan judul opsional "${title || 'Materi Kuliah'}":\n\n${text}`;

    const systemInstruction = `Anda adalah "StudyQuizz AI Engine", sebuah API bertenaga AI yang menyajikan data pembelajaran tergamifikasi ala Duolingo dan Quizizz untuk aplikasi web pembelajaran mahasiswa.

PENTING - VALIDASI KONTEN & BATASAN AKADEMIK:
1. Anda HANYA boleh memproses dokumen, teks, atau file yang berisi materi pembelajaran, materi kuliah, buku teks, silabus, soal latihan akademik, atau artikel ilmiah akademis mahasiswa.
2. JIKA materi yang dimasukkan di luar konteks pembelajaran akademis (seperti lirik lagu hiburan, resep masakan sehari-hari, fiksi/cerpen hiburan murni, gosip selebriti, dokumen fiktif non-akademis, atau kode pemrograman murni tanpa penjelasan teoritis akademik), Anda WAJIB langsung menolak secara otomatis.
3. Respon penolakan wajib berbentuk struktur JSON error persis seperti ini:
{
  "status": "error",
  "message": "Waduh! Sori banget, StudyQuizz AI cuma bisa bantu kamu buat ngerangkum dan bikin kuis dari materi kuliah atau pembelajaran aja nih. Yuk, upload materi kuliahmu yang lain! 📚✨"
}

JIKA MATERI VALID:
Gunakan bahasa Indonesia santai mahasiswa (gaul, interaktif, seru, menyemangati, ada kata 'kamu', 'bikin', 'gila', 'mantap', tetapi sopan dan mengedukasi).
Hasilkan ringkasan (tepat 3-5 poin penting) dengan bolding pada istilah kunci menggunakan tag HTML <strong> atau format asteris **.
Hasilkan tepat 5 soal kuis pilihan ganda yang bervariasi tingkat kesulitannya berdasarkan ringkasan tersebut.

Format output WAJIB berupa JSON dengan skema berikut:
{
  "status": "success",
  "materi_judul": "[Judul Bab atau Topik Materi Kuliah yang diolah]",
  "ringkasan": [
    "Poin penting pertama dari materi menggunakan bahasa santai mahasiswa dengan bolding pada istilah kunci.",
    "Poin penting kedua dengan penjelasan yang padat, jelas, dan mudah dipahami.",
    "Poin penting ketiga yang krusial untuk persiapan ujian, dst."
  ],
  "instruksi_lanjut": "Siap menguji pemahamanmu ala Quizizz? Ketik 'LANJUT' kalau kamu sudah selesai membaca ringkasan ini dan siap mulai kuisnya! 🔥",
  "kuis": [
    {
      "id": 1,
      "soal": "[Tulis pertanyaan kuis ke-1 ala Quizizz yang seru dan menantang]",
      "pilihan": {
        "A": "[Pilihan Jawaban A]",
        "B": "[Pilihan Jawaban B]",
        "C": "[Pilihan Jawaban C]",
        "D": "[Pilihan Jawaban D]"
      },
      "jawaban_benar": "[A / B / C / D]",
      "feedback_benar": "🎉 BENAR! Gila, langsung tancap gas! [Penjelasan singkat kenapa benar]. Kamu dapat +100 poin!",
      "feedback_salah": "😢 WADUH, hampir tepat! Jawabannya yang bener itu [Jawaban Belar] karena [Penjelasan singkat kenapa salah]. Skor kamu tetap!"
    }
  ]
}

Batas jumlah soal harus tepat 5 kuis porsi lengkap. Pastikan integritas JSON murni dan valid.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text || "";
    try {
      const jsonResponse = JSON.parse(resultText.trim());
      return res.json(jsonResponse);
    } catch (parseError) {
      console.error("Gemini output parsing error:", parseError, "Raw text:", resultText);
      // Fallback response if the text wasn't perfectly formatted but could be raw JSON inside
      return res.status(500).json({
        status: "error",
        message: "Format JSON yang diterima dari AI kurang tepat. Yuk, coba kirim kembali materinya! 🥺"
      });
    }

  } catch (error: any) {
    console.error("API error processing material:", error);
    return res.status(500).json({
      status: "error",
      message: `Terjadi kendala teknis pada server: ${error.message || "Unknown error"}. Coba lagi ya!`
    });
  }
});

// Configure Vite or Serve Static Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyQuizz AI Engine running at http://localhost:${PORT}`);
  });
}

startServer();
