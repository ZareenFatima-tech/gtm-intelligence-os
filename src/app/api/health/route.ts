import { NextResponse } from 'next/server';
import { integrationHealth } from '@/lib/store';
export async function GET() { return NextResponse.json({ integrations: integrationHealth() }); }
