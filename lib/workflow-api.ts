import { API_BASE_URL, fetchAPI } from './api';

export async function workflow<T>(path: string, body?: unknown, method?: string): Promise<T> {
  const result = await fetchAPI<T | { data: T }>(path, {
    method: method || (body === undefined ? 'GET' : 'POST'),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return result && typeof result === 'object' && 'data' in result ? result.data : result as T;
}

export async function downloadWorkflow(path: string, filename: string) {
  const response = await fetch(`${API_BASE_URL}/${path}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } });
  if (!response.ok) throw new Error('ไม่สามารถดาวน์โหลดเอกสาร กรุณาตรวจสอบสิทธิ์และสถานะงาน');
  const url = URL.createObjectURL(await response.blob());
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('ใช้ภาพ JPG, PNG หรือ WebP ขนาดไม่เกิน 8 MB ต่อภาพ');
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('อ่านภาพไม่สำเร็จ')); reader.readAsDataURL(file);
  });
}
