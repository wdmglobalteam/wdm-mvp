// app/page.tsx
'use client';

import { HeroSection } from "@/components/HeroSection";
import { RealmsCarousel } from "@/components/RealmsCarousel";
import { ModuleTimeline } from "@/components/ModuleTimeline";
import { WhyWDM } from "@/components/WhyWDM";
import { GamificationProgress } from "@/components/GamificationProgress";
import { Footer } from "@/components/Footer";

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Handle OAuth codes that land on root
  useEffect(() => {
    const code = searchParams.get('code');
    if (code) {
      // ✅ FIXED: Added opening parenthesis for function call
      router.replace(`/api/auth/callback?code=${code}`);
    }
  }, [searchParams, router]);

  return (
    <>
      <HeroSection />
      <RealmsCarousel />
      <ModuleTimeline />
      <WhyWDM />
      <GamificationProgress />
      <Footer />
    </>
  );
}