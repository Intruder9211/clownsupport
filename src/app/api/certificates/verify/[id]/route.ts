import { NextResponse } from 'next/server';
import { getCertificateById, getUserById } from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: 'Certificate ID is required' }, { status: 400 });
    }

    const cert = await getCertificateById(id);
    if (!cert) {
      return NextResponse.json({
        success: false,
        valid: false,
        message: 'Certificate not found. This certificate may be invalid or forged.'
      }, { status: 404 });
    }

    const donor = await getUserById(cert.userId);

    return NextResponse.json({
      success: true,
      valid: true,
      message: 'Certificate verified successfully.',
      certificate: {
        certificateId: cert.certificateId,
        causeName: cert.causeName,
        amount: cert.amount, // In ₹
        date: cert.date,
        userName: cert.userName,
        donorRole: donor?.role || 'Donor',
        verifiedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Verify certificate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
