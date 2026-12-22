import { NextResponse } from 'next/server';
import { createLead } from '@/lib/store';
import { leadCreateSchema } from '@/lib/schemas';
/** Lead-capture webhook (website forms / ad platforms). Verify WEBHOOK_SIGNING_SECRET header in production. */
export async function POST(req: Request) {
  const secret = process.env.WEBHOOK_SIGNING_SECRET;
  if (secret && req.headers.get('x-webhook-secret') !== secret)
    return NextResponse.json({ error: 'invalid signature' }, { status: 401 });
  const parsed = leadCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  return NextResponse.json(createLead({ ...parsed.data, source: parsed.data.source || 'Webhook' }), { status: 201 });
}
