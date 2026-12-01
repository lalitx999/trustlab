// app/trustlabcam/layout.tsx
'use client';

import React from 'react';
import { CamToastProvider } from './CamToastContext';

export default function TrustLabCamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CamToastProvider>{children}</CamToastProvider>;
}