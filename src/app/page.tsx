"use client"
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Star, Leaf, Flame, ArrowDownRight } from 'lucide-react';
import { menuItems } from '@/data/menu';
import { Button } from '@/components/ui/Button';
import { lookupCustomer } from '@/features/club/actions';
import { toast } from 'sonner';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const router = useRouter();
  const heroRef = useRef<HTMLDivElement>(null);
  const [lookupData, setLookupData] = useState({ name: '', code: '' });
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    // Hero Animations
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-reveal',
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: 'power3.out', delay: 2.2 }
      );

      gsap.fromTo('.scale-logo',
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 0.35, duration: 2.5, ease: 'power2.out', delay: 1.5 }
      );

      // Section Reveals
      gsap.utils.toArray('.reveal').forEach((el: any) => {
        gsap.fromTo(el,
          { y: 60, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
            }
          }
        );
      });

      // Card Float
      gsap.to('#visual-card', {
        y: -20, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupError('');
    try {
      const data = await lookupCustomer({ name: lookupData.name, membershipCode: lookupData.code });
      toast.success('Willkommen zurück!');
      router.push(`/club/dashboard?code=${data.membershipCode}&name=${encodeURIComponent(data.name)}`);
    } catch (err: any) {
      setLookupError(err.message || 'Nicht gefunden');
      toast.error('Mitglied nicht gefunden.');
      setLookupLoading(false);
    }
  };

  return (
    <main className="bg-obsidian-base overflow-x-hidden">



      {/* HERO SECTION */}
      <section ref={heroRef} className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden pt-16 md:pt-20">
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center -translate-y-[15vh]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] md:w-[60vw] h-[90vw] md:h-[60vw] bg-gold/20 rounded-full blur-[60px] md:blur-[150px] animate-pulse-slow"></div>
        </div>

        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center mt-12 md:mt-0">
          {/* Header with Search */}
          <div className="relative z-40 w-full max-w-2xl mx-auto mb-10 hero-reveal opacity-0">
            <div className="flex items-center justify-center gap-2 md:gap-4 bg-obsidian-surface/95 backdrop-blur-xl border border-white/15 p-2 md:p-3 rounded-full shadow-[0_20px_50px_-10px_rgba(0,0,0,1)] w-full">
              <div className="hidden lg:block text-[9px] font-bold text-gold uppercase tracking-[0.3em] whitespace-nowrap ml-4">Stempel-Check:</div>
              <form onSubmit={handleLookup} className="flex flex-1 w-full gap-2 justify-between">
                <input
                  type="text"
                  placeholder="NAME"
                  aria-label="Name"
                  required
                  value={lookupData.name}
                  onChange={(e) => setLookupData({ ...lookupData, name: e.target.value })}
                  className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-3 py-2 md:py-1.5 text-[16px] md:text-xs text-white focus:outline-none focus:border-gold/50 transition-colors uppercase font-bold tracking-widest"
                />
                <input
                  type="text"
                  placeholder="CODE"
                  aria-label="Member Code"
                  required
                  value={lookupData.code}
                  onChange={(e) => setLookupData({ ...lookupData, code: e.target.value })}
                  className="w-20 md:w-28 bg-white/5 border border-white/10 rounded-full px-2 md:px-4 py-2 md:py-1.5 text-[16px] md:text-xs text-white focus:outline-none focus:border-gold/50 transition-colors uppercase font-bold tracking-widest text-center"
                />
                <Button type="submit" disabled={lookupLoading} variant="gold" className="rounded-full px-3 py-1.5 h-auto text-[9px] md:text-xs font-bold shrink-0 min-w-max">
                  {lookupLoading ? '...' : 'PRÜFEN'}
                </Button>
              </form>
              {lookupError && <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-red-500 font-bold uppercase animate-pulse">{lookupError}</div>}
            </div>
          </div>

          <div className="inline-block overflow-hidden mb-4">
            <div className="text-[10px] md:text-xs font-bold tracking-[0.4em] text-gold uppercase hero-reveal">Schmecke die Exzellenz</div>
          </div>

          <h1 className="font-display font-bold text-[clamp(2rem,11vw,12rem)] leading-[0.85] uppercase mb-6 md:mb-8 relative z-20">
            <div className="overflow-hidden"><span className="block hero-reveal">Kebab</span></div>
            <div className="overflow-hidden"><span className="block text-outline hero-reveal">Re</span></div>
            <div className="overflow-hidden"><span className="block text-gold text-glow hero-reveal">Defined</span></div>
          </h1>

          <div className="max-w-xl mx-auto mb-12 px-4">
            <p className="text-gray-400 font-sans text-sm md:text-lg leading-relaxed hero-reveal opacity-0">
              Kein Fast Food. Ein Statement. <br />
              Frische Zutaten, exklusive Rezepturen und das Herz von Nürnberg.
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-center gap-4 md:gap-6 hero-reveal opacity-0 mt-8">
            <Link href="#club" className="btn-magnetic px-10 py-4 border border-white/20 rounded-full text-xs font-bold tracking-[0.2em] hover:text-black cursor-hover inline-flex items-center justify-center group">
              <span>CLUB BEITRETEN</span>
              <ArrowRight className="ml-3 w-4 h-4 -rotate-45 group-hover:rotate-0 transition-transform" />
            </Link>
            <a href="https://search.google.com/local/writereview?placeid=ChIJf0mCBPlXn0cR8p77p3120sA" target="_blank" className="px-10 py-4 text-xs font-bold tracking-[0.2em] text-gray-500 hover:text-white transition-colors cursor-hover flex items-center justify-center gap-2">
              <Star className="w-5 h-5 text-gold fill-gold" /> GOOGLE BEWERTUNG
            </a>
          </div>

          <div className="mt-12 md:mt-20 hero-reveal opacity-0 flex flex-wrap items-center justify-center gap-6 md:gap-10">
            <a href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" className="w-20 h-20 md:w-32 md:h-32 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-2 transition-all group overflow-hidden relative shadow-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="z-10 group-hover:scale-110 transition-transform"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://www.tiktok.com/@doenerhaus_nuernberg?is_from_webapp=1&sender_device=pc" target="_blank" className="w-20 h-20 md:w-32 md:h-32 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-2 transition-all group overflow-hidden relative shadow-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="z-10 group-hover:scale-110 transition-transform"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></svg>
            </a>
            <a href="https://www.facebook.com/doenerhausnuernberg/" target="_blank" className="w-20 h-20 md:w-32 md:h-32 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-2 transition-all group overflow-hidden relative shadow-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="z-10 group-hover:scale-110 transition-transform"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
          </div>
        </div>


      </section>

      {/* MARQUEE */}
      <div className="py-10 border-y border-white/5 bg-obsidian-surface overflow-hidden relative z-20">
        <div className="flex whitespace-nowrap gap-24 animate-marquee items-center">
          {[1, 2].map((idx) => (
            <div key={idx} className="flex items-center gap-24">
              <div className="flex items-center gap-8 opacity-50">
                <span className="text-6xl font-display font-bold text-transparent text-outline">PREMIUM QUALITÄT</span>
                <Star className="text-gold w-8 h-8 fill-gold" />
              </div>
              <div className="flex items-center gap-8 opacity-50">
                <span className="text-6xl font-display font-bold text-white">100% FRISCHES FLEISCH</span>
                <Flame className="text-gold w-8 h-8 fill-gold" />
              </div>
              <div className="flex items-center gap-8 opacity-50">
                <span className="text-6xl font-display font-bold text-transparent text-outline">HANDGEMACHT</span>
                <Leaf className="text-gold w-8 h-8 fill-gold" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LOYALTY SECTION */}
      <section id="club" className="py-20 md:py-32 relative">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 md:gap-20 items-center">
            <div className="reveal">
              <span className="text-gold tracking-[0.4em] text-[10px] font-bold uppercase block mb-6">Exklusiver Zugang</span>
              <h2 className="text-4xl md:text-7xl font-display font-bold text-white mb-6 md:mb-8 leading-tight">
                BLACK <br /> <span className="text-outline">MEMBER</span>
              </h2>
              <p className="text-gray-400 text-sm md:text-lg mb-8 font-light leading-relaxed">
                Werde Teil des inneren Kreises. Sammle Punkte, genieße Vorteile.
              </p>

              {/* Multi-Tier Rewards Showcase */}
              <div className="grid grid-cols-2 gap-4 mb-12">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-gold transition-colors">
                  <div className="w-10 h-10 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-xl shadow-[0_0_15px_rgba(255,107,0,0.2)]">5</div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                    <div className="text-white font-bold text-sm">Gratis Becher</div>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-gold transition-colors">
                  <div className="w-10 h-10 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-xl shadow-[0_0_15px_rgba(255,107,0,0.2)]">9</div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                    <div className="text-white font-bold text-sm">Gratis Pommes</div>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-gold transition-colors">
                  <div className="w-10 h-10 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-xl shadow-[0_0_15px_rgba(255,107,0,0.4)]">12</div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                    <div className="text-white font-bold text-sm">Gratis Döner</div>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-gold transition-colors relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent"></div>
                  <div className="w-10 h-10 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-xl shadow-[0_0_15px_rgba(255,107,0,0.6)] relative z-10">20</div>
                  <div className="relative z-10">
                    <div className="text-[10px] uppercase tracking-widest text-gold font-bold flex items-center gap-1">Ultimativ <Star className="w-3 h-3 fill-gold" /></div>
                    <div className="text-white font-bold text-sm">Döner Teller</div>
                  </div>
                </div>
              </div>

              <div className="relative group mt-8">
                <div className="absolute -inset-1 bg-gradient-to-r from-gold to-orange-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative glass-panel p-8 md:p-12 rounded-xl flex flex-col items-center text-center">
                  <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-4">Werde Teil der Elite</h3>
                  <p className="text-sm md:text-base text-gray-400 mb-8 max-w-sm mx-auto font-light leading-relaxed">
                    Sichere dir exklusive Rabatte, sammle Stempel bei jedem Besuch und schalte kostenlose Prämien frei. Die Anmeldung dauert nur 30 Sekunden.
                  </p>
                  <Link href="/club/register" className="w-full bg-gold hover:bg-white text-black py-4 md:py-5 rounded-xl font-bold uppercase tracking-[0.2em] transition-all transform hover:-translate-y-1 shadow-[0_0_20px_rgba(255,107,0,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)]">
                    JETZT KOSTENLOS REGISTRIEREN
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative flex justify-center reveal mt-8 lg:mt-0 w-full overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-[60px] md:blur-[80px]"></div>
              <div id="visual-card" className="w-full max-w-[340px] md:max-w-md aspect-[1.6/1] md:h-[260px] card-bg-front p-5 md:p-8 flex flex-col justify-between text-left relative overflow-hidden shadow-2xl">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 blur-3xl rounded-full -mr-16 -mt-16"></div>

                <div className="flex justify-between items-start relative z-10">
                  <div>
                    <div className="font-display font-bold text-lg md:text-2xl text-white tracking-widest uppercase leading-tight">DÖNERHAUS</div>
                    <div className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] text-gold mt-1 font-bold">Elite Mitglied</div>
                  </div>
                </div>

                <div className="flex justify-between items-end border-t border-white/5 pt-3 md:pt-4 relative z-10 mt-auto">
                  <div>
                    <div className="text-[8px] uppercase tracking-widest text-gray-500 mb-1">Mitgliedsname</div>
                    <div className="font-display text-[10px] md:text-sm text-gray-300 uppercase tracking-wider truncate">DEIN NAME HIER</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU HIGHLIGHTS */}
      <section id="menu" className="py-32 bg-obsidian-surface">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8 reveal">
            <div>
              <span className="text-gold tracking-[0.4em] text-[10px] font-bold uppercase block mb-4">Signature Kollektion</span>
              <h2 className="text-5xl md:text-7xl font-display font-bold text-white uppercase leading-none">
                Meisterwerk <br /> <span className="text-outline">Menü</span>
              </h2>
            </div>
            <p className="text-gray-500 max-w-sm text-sm leading-relaxed">
              Jedes Gericht ist das Ergebnis monatelanger Experimente mit Aromen und Texturen. Premium-Qualität ohne Kompromisse.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {menuItems.slice(0, 3).map((item, i) => (
              <div key={item.id} className="reveal group">
                <div className="relative h-[400px] overflow-hidden rounded-2xl mb-6 mask-blur">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110 filter-sharp"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <div className="px-4 py-1 bg-gold text-black font-bold text-[10px] tracking-widest uppercase rounded-full">
                      {item.price}
                    </div>
                  </div>
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase tracking-tighter">{item.title}</h3>
                <p className="text-gray-500 text-xs leading-relaxed mb-6 font-medium">{item.description}</p>
                <Link href="/club/register" className="inline-flex items-center gap-2 text-gold text-[10px] font-bold tracking-widest uppercase hover:gap-4 transition-all cursor-hover">
                  Jetzt Probieren <ArrowDownRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-40 bg-obsidian-base relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[20vw] font-display font-bold text-white/[0.02] uppercase tracking-tighter pointer-events-none select-none whitespace-nowrap">
          EXCELLENCE
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="reveal order-2 lg:order-1">
              <span className="text-gold tracking-[0.4em] text-[10px] font-bold uppercase block mb-6">Unsere Philosophie</span>
              <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-8 leading-tight">
                Angetrieben von <br /> <span className="text-gold">Leidenschaft.</span>
              </h2>
              <div className="space-y-6 text-gray-400 text-lg font-light leading-relaxed">
                <p>Wir haben nicht einfach nur einen weiteren Dönerladen gebaut. Wir haben ein Heiligtum für Geschmack geschaffen.</p>
                <p>Jeder Spieß ist ein Meisterwerk der Marinierung. Jede Sauce ist ein unter Verschluss gehaltenes Geheimnis. Wir glauben, dass Street Food den gleichen Respekt verdient wie Fine Dining.</p>
              </div>
              <div className="mt-12 pt-10 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gold mb-2">Standort</h4>
                  <p className="text-2xl md:text-3xl font-display font-bold text-white leading-tight mb-4">
                    Nürnberger <br /> Straße 1, 90402
                  </p>
                  <a
                    href="https://maps.app.goo.gl/mrrNnmAd2wxpks1m7?g_st=ic"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-black hover:border-gold transition-all"
                  >
                    <MapPin className="w-4 h-4" /> Auf Karte öffnen
                  </a>
                </div>
              </div>
            </div>
            <div className="reveal order-1 lg:order-2">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden glass-panel p-4 mask-blur">
                <div className="relative w-full h-full rounded-2xl overflow-hidden">
                  <Image
                    src="/pics/7.webp"
                    alt="Restaurant Storefront"
                    fill
                    className="object-cover filter-sharp"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gold rounded-2xl flex items-center justify-center rotate-6 shadow-2xl">
                  <span className="text-black font-display font-bold text-3xl">100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
          display: flex;
          width: fit-content;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        .filter-sharp {
          filter: contrast(1.15) brightness(1.05) saturate(1.1);
        }
        .mask-blur {
          mask-image: radial-gradient(circle, black 65%, transparent 100%);
          -webkit-mask-image: radial-gradient(circle, black 65%, transparent 100%);
        }
      `}</style>
    </main>
  );
}
