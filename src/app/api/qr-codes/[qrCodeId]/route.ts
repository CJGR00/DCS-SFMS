import QRCode from 'qrcode';
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(_request: Request, context: { params: Promise<{ qrCodeId: string }> }) {
  const session = await requireAuth();
  if (session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { qrCodeId } = await context.params;
  const qrCode = await prisma.qRCode.findUnique({ where: { id: qrCodeId }, select: { codeString: true } });
  if (!qrCode) {
    return NextResponse.json({ error: 'QR code not found' }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const image = await QRCode.toBuffer(`${baseUrl}/q/${qrCode.codeString}`, { width: 480, margin: 1 });
  return new NextResponse(Uint8Array.from(image), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=300' } });
}
