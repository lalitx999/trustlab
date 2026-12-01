export function inspectionResult(result?: string | null, certificateStatus?: string | null) {
  if (certificateStatus === 'revoked') return { label: 'ระงับ (Revoked)', description: 'ใบรับรองฉบับนี้ถูกระงับโดยผู้ดูแลระบบ ไม่สามารถใช้ยืนยันการรับรองได้', tone: 'red', icon: 'x' } as const;
  if (certificateStatus === 'expired') return { label: 'หมดอายุ (Expired)', description: 'ใบรับรองฉบับนี้หมดอายุแล้ว ไม่อยู่ในระยะเวลารับรอง', tone: 'amber', icon: 'alert' } as const;
  if (result === 'fake') return { label: 'NOT AUTHENTICATED – ไม่ผ่านเกณฑ์การรับรองความแท้', description: 'ไม่ผ่านเกณฑ์การรับรองความแท้', tone: 'red', icon: 'x' } as const;
  if (result === 'inconclusive') return { label: 'UNABLE TO AUTHENTICATE – ข้อมูลหรือผลตรวจไม่เพียงพอที่จะสรุป', description: 'ข้อมูลหรือผลตรวจไม่เพียงพอที่จะสรุป', tone: 'amber', icon: 'alert' } as const;
  if (result === 'authentic') return { label: 'AUTHENTIC – ผ่านเกณฑ์', description: 'ผ่านเกณฑ์การตรวจสอบ', tone: 'green', icon: 'check' } as const;
  return { label: 'ยังไม่มีผลตรวจ', description: 'ยังไม่มีผลตรวจที่ยืนยัน กรุณารอผลจากผู้เชี่ยวชาญ', tone: 'neutral', icon: 'alert' } as const;
}
