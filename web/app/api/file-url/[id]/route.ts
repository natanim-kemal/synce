import { NextRequest } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = request.headers.get('authorization');
  const api = process.env.SYNCE_API_URL || 'http://127.0.0.1:3000';
  const response = await fetch(`${api}/files/download/${encodeURIComponent(id)}`, {
    headers: auth ? { authorization: auth } : {},
    redirect: 'manual',
  });
  const location = response.headers.get('location');
  if (!location) {
    return Response.json({ message: 'File not found' }, { status: response.status === 302 ? 404 : response.status });
  }
  return Response.json({ url: location });
}
