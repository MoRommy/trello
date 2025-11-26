import dbConnect from '@/lib/mongodb';
import Card from '@/models/Card';
import { NextResponse } from 'next/server';

export async function GET(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const listId = searchParams.get('listId');

  if (!listId) return NextResponse.json({ success: false }, { status: 400 });

  try {
    const cards = await Card.find({ listId: listId });
    return NextResponse.json({ success: true, data: cards });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function POST(request) {
  await dbConnect();
  try {
    const body = await request.json();
    const card = await Card.create(body);
    return NextResponse.json({ success: true, data: card }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const body = await request.json();

  try {
    const card = await Card.findByIdAndUpdate(id, body, { new: true });
    return NextResponse.json({ success: true, data: card });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function DELETE(request) {
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  try {
    await Card.findByIdAndDelete(id);
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}