import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const { data, error } = await supabase
    .from("birthdays")
    .select("*")
    .order("birthday", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, birthday, relationship, admin_secret } = body;

  if (admin_secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!name || !birthday || !relationship) {
    return NextResponse.json(
      { error: "name, birthday, and relationship are required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("birthdays")
    .insert({ name, birthday, relationship })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
