import dbConnect from '@/lib/mongodb';
import List from '@/models/List';
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get('boardId');

  if (!boardId) return NextResponse.json({ success: false }, { status: 400 });

  try {
    const lists = await List.find({ boardId: boardId });
    return NextResponse.json({ success: true, data: lists });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function POST(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const list = await List.create(body);
    return NextResponse.json({ success: true, data: list }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function PUT(request) {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const body = await request.json();

    try {
      const list = await List.findByIdAndUpdate(id, body, { new: true });
      return NextResponse.json({ success: true, data: list });
    } catch (error) {
      return NextResponse.json({ success: false }, { status: 400 });
    }
  }

export async function DELETE(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  try {
    await List.findByIdAndDelete(id);
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
      return NextResponse.json({ success: false }, { status: 400 });
  }
}