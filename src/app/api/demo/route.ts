import { NextResponse } from 'next/server';
import { runDemoScenario } from '@/lib/store';
export async function POST() { return NextResponse.json(runDemoScenario()); }
