import { NextResponse } from "next/server";
import { Student } from "@/types";

export async function GET() {
  const webhookUrl = process.env.N8N_WEBHOOK_URL_READ_STUDENTS;
  if (!webhookUrl) {
    return NextResponse.json({ error: "Webhook URL not configured" }, { status: 500 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);

  try {
    const res = await fetch(webhookUrl, {
      method: "GET",
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`n8n error: ${res.status}`);

    const raw = await res.json();
    // n8n returns array of {json: Student} objects from Code node
    type RawItem = { json?: Student } | Student;
    const students: Student[] = Array.isArray(raw)
      ? (raw as RawItem[]).map((item) =>
          "json" in item && item.json ? (item.json as Student) : (item as Student)
        )
      : [];

    return NextResponse.json(students);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    clearTimeout(timeout);
  }
}
