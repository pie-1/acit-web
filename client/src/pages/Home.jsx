import { Hero } from '@/components/home/Hero';
import { Story } from '@/components/home/Story';
import { Chairs, MissionBriefs, JoinCTA } from '@/components/home/HomeSections';
import { Testimonials } from '@/components/home/Testimonials';

export function Home() {
  return (
    <div className="flex flex-col w-full">
      <Hero />
      <Story />
      <Chairs />
      <MissionBriefs />
      <Testimonials />      
      <JoinCTA />
    </div>
  );
}