"use client"
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Ticket, Gift, Copy, Check, Sparkles, Download, Printer, ArrowLeft, Wifi, Zap } from 'lucide-react';
import Link from 'next/link';
import { toPng } from 'html-to-image';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [membershipCode, setMembershipCode] = useState('');
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [showIosSaveModal, setShowIosSaveModal] = useState(false);
  const [dataUrlBase64, setDataUrlBase64] = useState('');

  const handleWalletDownload = () => {
    if (!membershipCode) return;
    window.location.href = `/wallet.php?code=${membershipCode}&name=${encodeURIComponent(formData.name)}`;
  };

  const handleDownload = async () => {
    if (cardRef.current === null) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });

      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (isIOS) {
        setDataUrlBase64(dataUrl);
        setShowIosSaveModal(true);
      } else {
        const link = document.createElement('a');
        link.download = `donerhaus-vip-card-${membershipCode}.png`;
        link.href = dataUrl;

        if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
          try {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], link.download, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file] });
              return;
            }
          } catch (e) {
            console.error(e);
          }
        }

        link.click();
      }
    } catch (err) {
      console.error('oops, something went wrong!', err);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(membershipCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const name = formData.name.trim();
      const phone = formData.phone.trim();

      if (!name || !phone) {
        setError('Name und Telefonnummer sind erforderlich');
        return;
      }

      // Check if phone number already exists
      const { data: existing } = await supabase
        .from('Customer')
        .select('id')
        .eq('phone', phone)
        .single();

      if (existing) {
        setError('Diese Telefonnummer ist bereits registriert');
        return;
      }

      // Generate unique membership code
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();

      const { data, error: insertError } = await supabase
        .from('Customer')
        .insert([{ name, phone, membershipCode: code, coupons: 0 }])
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setMembershipCode(data.membershipCode);
    } catch (err) {
      setError('Verbindungsfehler. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-obsidian-base pt-24 md:pt-52 pb-20 px-4 md:px-6 relative overflow-x-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gold/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-8 md:mb-12 uppercase text-[10px] font-bold tracking-widest">
          <ArrowLeft className="w-3 h-3" /> Zurück zur Startseite
        </Link>

        <AnimatePresence mode="wait">
          {!membershipCode ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
            >
              <div>
                <span className="text-gold tracking-[0.4em] text-[10px] font-bold uppercase block mb-4 md:mb-6">Prestige Mitgliedschaft</span>
                <h1 className="text-3xl md:text-7xl font-display font-bold text-white mb-6 md:mb-8 leading-tight uppercase">
                  Werde Teil der <br /> <span className="text-outline">Elite</span>
                </h1>
                <p className="text-gray-400 text-sm md:text-lg mb-8 md:mb-12 font-light leading-relaxed">
                  Schalte exklusive Privilegien frei. Sammle Stempel, genieße Belohnungen.
                </p>

                <div className="grid grid-cols-2 gap-4 md:gap-6 mb-8">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.2)]">5</div>
                    <div>
                      <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                      <div className="text-white font-bold text-xs">Gratis Becher</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.2)]">9</div>
                    <div>
                      <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                      <div className="text-white font-bold text-xs">Gratis Pommes</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.4)]">12</div>
                    <div>
                      <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Belohnung</div>
                      <div className="text-white font-bold text-xs">Gratis Döner</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent"></div>
                    <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.6)] relative z-10">20</div>
                    <div className="relative z-10">
                      <div className="text-[9px] uppercase tracking-widest text-gold font-bold flex items-center gap-1">Ultimativ</div>
                      <div className="text-white font-bold text-xs">Döner Teller</div>
                    </div>
                  </div>
                </div>
              </div>

              <Card className="p-6 md:p-10 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-gold/50 to-transparent rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity"></div>
                <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8 relative z-10">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-1 font-bold">Vollständiger Name</label>
                    <Input
                      type="text"
                      placeholder="z.B. Max Mustermann"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-gray-500 ml-1">Handynummer</label>
                    <Input
                      type="tel"
                      placeholder="+49 123..."
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest leading-relaxed p-2 bg-red-500/10 border border-red-500/20 rounded-md">{error}</p>}

                  <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
                    {loading ? 'Wird bearbeitet...' : 'JETZT REGISTRIEREN'}
                  </Button>
                </form>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 md:space-y-12 pt-12 md:pt-8"
            >
              <div className="max-w-2xl mx-auto">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8 border border-gold/30">
                  <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-gold" />
                </div>
                <h2 className="text-3xl md:text-7xl font-display font-bold text-white uppercase tracking-tighter mb-4">Privileg <span className="text-gold">Aktiviert</span></h2>
                <p className="text-gray-500 text-sm md:text-lg font-light mb-8 md:mb-12">Willkommen im Club. Deine Reise zu exzellentem Geschmack beginnt jetzt.</p>
              </div>

              <div className="relative flex justify-center mb-12 w-full overflow-hidden">
                <div ref={cardRef} id="visual-card" className="w-full max-w-[340px] md:max-w-[400px] aspect-[1.6/1] card-bg-front p-5 md:p-8 flex flex-col justify-between text-left relative overflow-hidden group shadow-2xl">
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-3xl rounded-full -mr-16 -mt-16"></div>

                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <div className="font-display font-bold text-lg md:text-2xl text-white tracking-widest leading-tight">DÖNERHAUS</div>
                      <div className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] text-gold mt-1 font-bold">Elite Mitglied</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-white p-1.5 rounded-lg shadow-xl">
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipCode}`} className="w-full h-full object-cover" alt="QR" />
                      </div>
                      <Wifi className="text-white/20 w-4 h-4 rotate-90" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 md:gap-4 relative z-10">
                    <Zap className="text-white/40 w-3 h-3 md:w-4 md:h-4 fill-white/40" />
                    <div className="px-2 md:px-3 py-1 bg-gold/10 border border-gold/20 rounded-full">
                      <span className="text-[7px] md:text-[8px] font-bold text-gold uppercase tracking-[0.2em]">Next Reward: Gratis Becher (5)</span>
                    </div>
                  </div>

                  <div className="relative z-10">
                    <div className="text-[8px] md:text-[9px] uppercase tracking-widest text-gray-500 mb-1 font-bold">Mitglieds-ID</div>
                    <div className="font-mono text-xl md:text-3xl text-white tracking-widest text-glow mb-2 md:mb-4">{membershipCode}</div>
                    <div className="flex justify-between items-end border-t border-white/5 pt-3 md:pt-4">
                      <div>
                        <div className="text-[8px] uppercase tracking-widest text-gray-500 mb-1">Mitgliedsname</div>
                        <div className="font-display text-[10px] md:text-sm text-gray-300 uppercase tracking-wider truncate max-w-[120px] md:max-w-none">{formData.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[8px] uppercase tracking-widest text-gray-500 mb-1">Stempel</div>
                        <div className="text-white font-bold text-md md:text-lg">0<span className="text-gray-600 text-xs ml-1">/ 5</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <Button onClick={handleCopy} variant="outline" className="rounded-full px-6 py-3 h-auto text-[10px] border-white/10">
                  {copied ? 'Kopiert!' : 'Code kopieren'}
                </Button>
                <Button onClick={handleDownload} variant="gold" className="rounded-full px-6 py-3 h-auto text-[10px]">
                  <Download className="w-3 h-3 mr-2" /> Als Bild speichern
                </Button>
                <Button
                  onClick={handleWalletDownload}
                  variant="outline"
                  className="rounded-full px-6 py-3 h-auto text-[10px] border-white/10"
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.96.95-2.06 1.92-3.72 1.92-1.61 0-2.14-1.01-4.07-1.01-1.93 0-2.52 1-4.02 1.01-1.58.01-2.82-1.12-3.8-2.55C.44 18.23-1.08 15.42.98 11.75c1.02-1.8 2.86-2.95 4.84-2.95 1.5 0 2.92.95 3.83.95.9 0 2.64-1.15 4.45-1.15 1.61 0 3.01.6 4.02 1.81-3.32 1.76-2.77 6.44.82 7.89-.66 1.76-1.55 3.5-2.89 4.98zM13.03 6.94c.94-1.14 1.57-2.72 1.39-4.3-1.4.06-3.11.95-4.11 2.11-1 1.14-1.88 2.82-1.66 4.3 1.56.12 3.16-.86 4.38-2.11z" /></svg>
                  Apple Wallet
                </Button>
                <Button onClick={() => window.print()} variant="outline" className="rounded-full px-6 py-3 h-auto text-[10px]">
                  <Printer className="w-3 h-3 mr-2" /> Drucken
                </Button>
              </div>

              {showIosSaveModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
                  <div className="max-w-md w-full text-center">
                    <button
                      onClick={() => setShowIosSaveModal(false)}
                      className="absolute top-6 right-6 text-white/50 hover:text-white"
                    >
                      Schließen ✕
                    </button>
                    <p className="text-white font-bold mb-2 text-lg">Karte speichern (iOS)</p>
                    <p className="text-gold text-sm mb-6 animate-pulse">Lange auf das Bild drücken und "In Fotos sichern" wählen.</p>
                    <img src={dataUrlBase64} alt="Karte" className="w-full rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.1)] mb-8" />
                    <Button onClick={() => setShowIosSaveModal(false)} variant="outline" className="rounded-full">
                      Erledigt
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
