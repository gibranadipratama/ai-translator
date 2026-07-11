import { NextResponse } from "next/server";
import { getLanguageName } from "@/lib/languages";
import { AUTO_MODEL_ORDER, isValidModelId } from "@/lib/models";

const TONE_INSTRUCTIONS = {
  formal:
    "Gunakan gaya bahasa formal, baku, dan profesional — cocok untuk email kantor, dokumen resmi, atau tulisan akademik.",
  casual:
    "Gunakan gaya bahasa santai dan natural, seperti obrolan sehari-hari antar teman.",
  slang:
    "Gunakan gaya bahasa gaul/slang anak muda setempat, termasuk padanan idiom yang paling pas, bukan terjemahan kaku kata per kata.",
};

async function callGemini(model, apiKey, systemPrompt, text) {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: text.slice(0, 2000) }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      }),
    },
  );
}

function toFriendlyError(status, rawText) {
  let apiMessage = "";
  try {
    apiMessage = JSON.parse(rawText)?.error?.message ?? "";
  } catch {
    // rawText bukan JSON valid
  }

  switch (status) {
    case 400:
      return {
        message:
          "Permintaan tidak valid. Coba periksa kembali teks yang dikirim.",
        canRetry: false,
      };
    case 401:
    case 403:
      return {
        message:
          "API key Gemini tidak valid atau belum diatur dengan benar. Periksa GEMINI_API_KEY di file .env.local.",
        canRetry: false,
      };
    case 429:
      return {
        message:
          "Kuota API untuk model ini sudah habis untuk saat ini. Coba ganti ke model lain di atas, atau tunggu beberapa saat.",
        canRetry: false,
      };
    case 503:
      return {
        message:
          "Server AI sedang sibuk (lonjakan permintaan). Coba lagi dalam beberapa detik.",
        canRetry: true,
      };
    default:
      return {
        message: apiMessage
          ? `Terjadi kesalahan dari layanan AI: ${apiMessage}`
          : "Terjadi kesalahan tak terduga saat menerjemahkan. Coba lagi.",
        canRetry: true,
      };
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { text, sourceLang, targetLang, tone, model: requestedModel } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ translatedText: "" });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        translatedText: `[Demo tanpa GEMINI_API_KEY] "${text}" → (${tone}, ${getLanguageName(
          targetLang,
        )})`,
        detectedLanguage: sourceLang === "auto" ? "en" : sourceLang,
        usedModel: "demo",
      });
    }

    const systemPrompt = [
      `Kamu adalah mesin penerjemah profesional.`,
      `Terjemahkan teks pengguna ke dalam bahasa "${getLanguageName(targetLang)}".`,
      sourceLang === "auto"
        ? `Deteksi otomatis bahasa sumber teks tersebut.`
        : `Bahasa sumber adalah "${getLanguageName(sourceLang)}".`,
      TONE_INSTRUCTIONS[tone] ?? TONE_INSTRUCTIONS.casual,
      `Balas HANYA dalam format JSON murni tanpa markdown/code fence, dengan bentuk persis:`,
      `{"translatedText": "...", "detectedLanguage": "kode ISO 639-1, misal en/id/ja"}`,
    ].join(" ");

    const modelsToTry =
      requestedModel &&
      isValidModelId(requestedModel) &&
      requestedModel !== "auto"
        ? [requestedModel]
        : AUTO_MODEL_ORDER;

    let response = null;
    let lastStatus = 500;
    let lastErrText = "";
    let succeededModel = null;

    for (const model of modelsToTry) {
      response = await callGemini(model, apiKey, systemPrompt, text);

      if (response.ok) {
        succeededModel = model;
        break;
      }

      lastStatus = response.status;
      lastErrText = await response.text();

      // 503 = model lagi kelebihan beban (sementara) -> layak coba model
      // berikutnya di daftar (hanya berlaku saat mode "auto"). Selain itu
      // (400/401/429) tidak ada gunanya dicoba ulang dengan model lain.
      if (response.status !== 503) break;
    }

    if (!response.ok) {
      const { message, canRetry } = toFriendlyError(lastStatus, lastErrText);
      return NextResponse.json({ error: message, canRetry }, { status: 200 });
    }

    const data = await response.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const cleaned = raw.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { translatedText: raw };
    }

    return NextResponse.json({ ...parsed, usedModel: succeededModel });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan tak terduga di server. Coba lagi beberapa saat lagi.",
        canRetry: true,
      },
      { status: 200 },
    );
  }
}
