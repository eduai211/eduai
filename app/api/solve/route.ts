import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "Сначала добавь OPENAI_API_KEY в файл .env.local." }, { status: 500 });
    }

    const body = await request.json();
    const task = typeof body.task === "string" ? body.task.slice(0, 12000) : "";
    const grade = String(body.grade || "7");
    const subject = String(body.subject || "Автоопределение");
    const image = typeof body.image === "string" ? body.image : "";

    if (!task.trim() && !image) {
      return NextResponse.json({ error: "Добавь текст задания или изображение." }, { status: 400 });
    }
    if (image && (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(image) || image.length > 11_500_000)) {
      return NextResponse.json({ error: "Формат изображения не поддерживается или файл слишком большой." }, { status: 400 });
    }

    if (!process.env.OPENAI_MODEL) {
      return NextResponse.json({ error: "Укажи OPENAI_MODEL — название модели, доступной в твоём API-аккаунте, в файле .env.local." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const content: Array<Record<string, unknown>> = [{
      type: "input_text",
      text: `Ты — EduAI, доброжелательный и точный репетитор для ученика ${grade} класса. Предмет: ${subject}. Реши задание и обучи ученика, а не просто выдай ответ. Сначала перепиши/уточни условие. Затем объясни решение по нумерованным шагам простым языком, покажи формулы и вычисления, в конце дай ответ и короткую проверку. Если данных недостаточно или фото неразборчивое, честно скажи, что именно нужно уточнить. Не выдумывай условие. Отвечай на русском языке. Задание: ${task || "Реши задание на приложенном изображении."}`
    }];
    if (image) content.push({ type: "input_image", image_url: image, detail: "high" });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL,
      input: [{ role: "user", content: content as never }],
    });

    return NextResponse.json({ answer: response.output_text || "Не удалось сформировать ответ. Попробуй ещё раз." });
  } catch (error) {
    console.error("EduAI solve error:", error);
    return NextResponse.json({ error: "Ошибка при решении задания. Проверь настройки API и попробуй снова." }, { status: 500 });
  }
}