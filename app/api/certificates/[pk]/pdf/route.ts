// app/api/certificates/[pk]/pdf/route.ts
import { NextRequest, NextResponse } from 'next/server';

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api').trim().replace(/\/+$/, '');
const API_BASE_URL = /^https?:\/\/[^/]+$/i.test(configuredApiUrl)
  ? `${configuredApiUrl}/api`
  : configuredApiUrl;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pk: string }> }
) {
  try {
    const resolvedParams = await params;
    const pk = resolvedParams.pk;

    if (!pk) {
      return NextResponse.json({ error: 'ระบุหมายเลขใบรับรองไม่ถูกต้อง' }, { status: 400 });
    }

    const backendPdfUrl = `${API_BASE_URL}/certificates/${encodeURIComponent(pk)}/pdf`;

    const res = await fetch(backendPdfUrl, {
      headers: {
        'Accept': 'application/pdf, */*',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      return NextResponse.json(
        { 
          error: `ไม่พบหมายเลขใบรับรอง ${pk} ในระบบ หรือยังไม่ได้ออกใบรับรอง`,
          status_code: res.status,
          target_url: backendPdfUrl,
          details: errorText
        },
        { status: res.status }
      );
    }

    const pdfBuffer = await res.arrayBuffer();

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="certificate_${pk}.pdf"`,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Failed to proxy certificate PDF request:', error);
    return NextResponse.json(
      { error: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ระบบใบรับรองได้ในขณะนี้' },
      { status: 500 }
    );
  }
}
