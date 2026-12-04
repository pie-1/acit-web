// src/pages/Home.jsx
import { Hero } from '@/components/home/Hero';
import { Story } from '@/components/home/Story';
import { MissionBriefs, JoinCTA } from '@/components/home/HomeSections';

export function Home() {
  return (
    <div className="flex flex-col w-full">
      <Hero />
      <Story />
      <MissionBriefs />
      <JoinCTA />
    </div>
  );
}