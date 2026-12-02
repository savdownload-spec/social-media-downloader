import { NextResponse } from 'next/server';

/**
 * Simple health check endpoint for testing scripts
 */
export async function GET() {
  return NextResponse.json({ ok: true, status: 'healthy' });
}
