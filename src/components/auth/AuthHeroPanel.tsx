import React from 'react';
import { CheckCircle2, ShieldCheck, Gift } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SubscriptionPlan } from '@/lib/types';
import { formatPlanName } from '@/lib/subscriptions';
import { inIndia } from '@/components/onboarding/onboarding';

export default function AuthHeroPanel({ freePlan, french }: { freePlan: SubscriptionPlan | null; french: boolean }) {
  // India is offered UPSC CDS and NCC only.
  const india = !french && inIndia();
  return (
    <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 h-screen max-h-screen relative flex-col justify-between p-8 xl:p-12 overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/images/auth-hero.jpg"
          alt={french ? 'Student practising French with headphones' : india ? 'Student preparing for CDS' : 'Student preparing for a language test in Kathmandu'}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 object-cover object-center w-full h-full brightness-[0.85]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/35 backdrop-brightness-95 dark:bg-black/50" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-slate-950/70 bg-transparent" />
      </div>

      <div className="relative z-10 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl overflow-hidden bg-white shadow-lg shadow-primary/30">
              <img src="/prepyo-mark.webp" alt="Prepyo" width={256} height={256} className="h-8 w-8 object-contain" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-white">
                prep<span className="text-primary">yo</span>
              </span>
              <span className="text-xs font-black uppercase tracking-wider bg-primary/25 text-blue-200 px-2 py-0.5 rounded-md border border-primary/40">
                {french ? 'CA' : india ? 'IN' : 'NP'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2 max-w-lg pt-2">
          <h2 className="font-display text-2xl xl:text-3xl font-black text-white leading-tight tracking-tight drop-shadow-md">
            {french ? 'Know your NCLC level before test day' : india ? 'Crack CDS & NCC exams' : 'One place to practise for your language test'}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            {french
              ? 'Practise listening, reading, writing and speaking for TCF Canada or TEF Canada, with AI marking on your writing and speaking.'
              : india
              ? 'CDS English, General Knowledge and Elementary Maths, timed and negatively marked, plus NCC B and C certificate exam practice.'
              : 'PTE, IELTS, TCF, TEF, EPS-TOPIK and JLPT: practise the real question types, sit full mock tests and see what to improve.'}
          </p>
        </div>
      </div>

      <div className="relative z-10 space-y-3.5">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {french ? (
            <HeroCard
              icon={<Gift className="w-4 h-4" />}
              iconClass="bg-amber-500/20 text-amber-400"
              title="TCF & TEF Canada"
              badge={<Badge variant="secondary" className="text-xs py-0 font-bold shrink-0">Free start</Badge>}
              tickClass="text-primary"
              points={['Level check with NCLC estimate', '5 practice tasks a day', '1 full mock test']}
            />
          ) : india ? (
            <HeroCard
              icon={<Gift className="w-4 h-4" />}
              iconClass="bg-amber-500/20 text-amber-400"
              title="CDS & NCC"
              badge={<Badge variant="secondary" className="text-xs py-0 font-bold shrink-0">Free start</Badge>}
              tickClass="text-primary"
              points={['IMA · INA · AFA · OTA papers', 'Full 2-hour mock tests', 'NCC B & C certificate exams']}
            />
          ) : (
            <HeroCard
              icon={<Gift className="w-4 h-4" />}
              iconClass="bg-amber-500/20 text-amber-400"
              title={formatPlanName(freePlan?.name || freePlan?.id) || 'Instant Free Starter'}
              badge={<Badge variant="secondary" className="text-xs py-0 font-bold shrink-0">NPR {freePlan?.priceNPR ?? 0}</Badge>}
              tickClass="text-primary"
              points={freePlan?.features?.length ? freePlan.features : ['5 practice tasks a day', '1 full mock test']}
            />
          )}
          <HeroCard
            icon={<ShieldCheck className="w-4 h-4 text-primary" />}
            iconClass="bg-primary/20 text-primary"
            title="Privacy & Security"
            badge={<Badge variant="indigo" className="text-xs py-0 font-bold uppercase shrink-0">256-Bit</Badge>}
            tickClass="text-primary"
            points={['Google OAuth Sign-In', 'Revocable User Sessions', '100% Student Data Safety']}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-300 px-1 font-medium">
          {french ? (
            <>
              <span>🇨🇦 French practice for Canada</span>
              <span className="text-primary font-semibold">TCF · TEF</span>
            </>
          ) : india ? (
            <>
              <span>🇮🇳 Defence exam practice for India</span>
              <span className="text-primary font-semibold">CDS · NCC</span>
            </>
          ) : (
            <>
              <span>🇳🇵 Kathmandu • Pokhara • Lalitpur • Chitwan</span>
              <span className="text-primary font-semibold">6 language tests</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface HeroCardProps {
  icon: React.ReactNode;
  iconClass: string;
  title: string;
  badge: React.ReactNode;
  tickClass: string;
  points: string[];
}

function HeroCard({ icon, iconClass, title, badge, tickClass, points }: HeroCardProps) {
  return (
    <div className="rounded-2xl bg-black/75 backdrop-blur-xl border border-white/20 p-4 shadow-2xl space-y-2.5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
        <div className="flex items-center gap-2">
          <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${iconClass}`}>
            {icon}
          </div>
          <span className="text-xs font-bold text-white truncate">{title}</span>
        </div>
        {badge}
      </div>

      <ul className="space-y-1.5 text-xs text-slate-200">
        {points.map(point => (
          <li key={point} className="flex items-center gap-2">
            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${tickClass}`} />
            <span><strong>{point}</strong></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
