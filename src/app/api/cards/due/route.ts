import { NextResponse } from "next/server";
import { getStudyQueue } from "@/lib/cards";

export async function GET() {
  return NextResponse.json(await getStudyQueue());
}
