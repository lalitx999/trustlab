'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, Settings, Check, X, ChevronDown, ChevronUp, Lock } from 'lucide-react';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a decision
    try {
      const consent = localStorage.getItem('trustlab_cookie_consent');
      if (!consent) {
        // Small delay for smooth entry animation
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    } catch {
      // Fallback if localStorage is inaccessible
      setIsVisible(true);
    }
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    try {
      localStorage.setItem(
        'trustlab_cookie_consent',
        JSON.stringify({
          preferences: prefs,
          consentedAt: new Date().toISOString(),
          version: '1.0',
        })
      );
    } catch (e) {
      console.error('Failed to save cookie consent', e);
    }
    setIsVisible(false);
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    saveConsent(allAccepted);
  };

  const handleAcceptNecessary = () => {
    const necessaryOnly: CookiePreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
    };
    setPreferences(necessaryOnly);
    saveConsent(necessaryOnly);
  };

  const handleSavePreferences = () => {
    saveConsent(preferences);
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6 md:p-8 flex justify-center pointer-events-none transition-all duration-500 ease-out"
      role="region"
      aria-label="การแจ้งเตือนคุกกี้"
    >
      <div className="w-full max-w-3xl bg-neutral-900/95 backdrop-blur-md text-white border border-neutral-800/80 rounded-2xl shadow-2xl pointer-events-auto overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500 ring-1 ring-white/10">
        {/* Main Banner Body */}
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="hidden sm:flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Cookie className="h-6 w-6" />
            </div>

            {/* Text & Content */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex sm:hidden h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Cookie className="h-4 w-4" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-white tracking-wide flex items-center gap-2">
                  <span>นโยบายความเป็นส่วนตัวและการใช้คุกกี้</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-neutral-800 text-neutral-400 border border-neutral-700">
                    PDPA
                  </span>
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
                เว็บไซต์ <strong className="text-amber-300 font-medium">TRUST LAB</strong> มีการใช้งานคุกกี้ (Cookies) เพื่อมอบประสบการณ์การใช้งานที่ดีที่สุด เพิ่มประสิทธิภาพความปลอดภัย และพัฒนาการให้บริการตรวจวิเคราะห์สินค้าแบรนด์เนมให้ตอบโจทย์คุณมากยิ่งขึ้น{' '}
                <Link
                  href="/privacy-policy"
                  className="text-amber-400 hover:text-amber-300 underline underline-offset-2 transition-colors inline-flex items-center gap-1 font-normal"
                >
                  อ่านนโยบายความเป็นส่วนตัว
                </Link>
              </p>
            </div>
          </div>

          {/* Preferences Dropdown Panel */}
          {showSettings && (
            <div className="mt-5 pt-5 border-t border-neutral-800 space-y-3.5 animate-in fade-in duration-300">
              {/* Strictly Necessary */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                <div className="space-y-0.5 pr-4">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-white">
                    <span>คุกกี้ที่จำเป็นต่อการใช้งาน (Strictly Necessary)</span>
                    <Lock className="h-3.5 w-3.5 text-neutral-400" />
                  </div>
                  <p className="text-xs text-neutral-400 leading-snug">
                    จำเป็นสำหรับการทำงานพื้นฐานของระบบ เช่น การรักษาความปลอดภัยและการจองคิว (ไม่สามารถปิดได้)
                  </p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                  เปิดใช้งานเสมอ
                </span>
              </div>

              {/* Analytics & Performance */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                <div className="space-y-0.5 pr-4">
                  <div className="text-sm font-medium text-white">
                    คุกกี้เพื่อการวิเคราะห์และประสิทธิภาพ (Analytics)
                  </div>
                  <p className="text-xs text-neutral-400 leading-snug">
                    ช่วยให้เราเข้าใจพฤติกรรมการเข้าชมเว็บไซต์ เพื่อปรับปรุงระบบและคุณภาพการบริการให้ดียิ่งขึ้น
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreferences((p) => ({ ...p, analytics: !p.analytics }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    preferences.analytics ? 'bg-amber-500' : 'bg-neutral-700'
                  }`}
                  role="switch"
                  aria-checked={preferences.analytics}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      preferences.analytics ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Marketing & Ads */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
                <div className="space-y-0.5 pr-4">
                  <div className="text-sm font-medium text-white">
                    คุกกี้เพื่อการตลาด (Marketing & Social Media)
                  </div>
                  <p className="text-xs text-neutral-400 leading-snug">
                    ใช้เพื่อนำเสนอโปรโมชันและสิทธิประโยชน์สมาชิกที่เหมาะสมกับความสนใจของคุณ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreferences((p) => ({ ...p, marketing: !p.marketing }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    preferences.marketing ? 'bg-amber-500' : 'bg-neutral-700'
                  }`}
                  role="switch"
                  aria-checked={preferences.marketing}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      preferences.marketing ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-5 pt-4 border-t border-neutral-800/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Toggle Settings Button */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-neutral-300 hover:text-white bg-neutral-800/60 hover:bg-neutral-800 transition-all border border-neutral-700/60"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{showSettings ? 'ซ่อนการตั้งค่า' : 'ตั้งค่าความเป็นส่วนตัว'}</span>
              {showSettings ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              {showSettings ? (
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 transition-all"
                >
                  <Check className="h-4 w-4" />
                  <span>บันทึกการตั้งค่า</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAcceptNecessary}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-neutral-300 hover:text-white bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700 transition-all"
                >
                  ปฏิเสธคุกกี้ที่ไม่จำเป็น
                </button>
              )}

              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-black bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all"
              >
                <ShieldCheck className="h-4 w-4 text-black" />
                <span>ยอมรับทั้งหมด</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
