"use client"
import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Printer, Copy, Star, Gift, ArrowRight, Check, Award, Flame, Zap } from 'lucide-react';
import { toPng } from 'html-to-image';
import { Button } from '@/components/ui/Button';
import { lookupCustomer, getBroadcasts, submitReview } from '@/features/club/actions';
import { toast } from 'sonner';

function DashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const rawCode = searchParams.get('code') || '';
    const rawName = searchParams.get('name') || '';

    const [user, setUser] = useState<any>(null);
    const [broadcasts, setBroadcasts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const [showImageModal, setShowImageModal] = useState(false);
    const [imageToDownload, setImageToDownload] = useState<string | null>(null);

    useEffect(() => {
        if (!rawCode || !rawName) {
            router.replace('/');
            return;
        }

        const fetchUser = async () => {
            try {
                const data = await lookupCustomer({ name: rawName, membershipCode: rawCode });
                setUser(data);
                const bData = await getBroadcasts(data.phone, data.membershipCode);
                setBroadcasts(bData);
            } catch (err: any) {
                setError(err.message || 'Mitglied nicht gefunden.');
                toast.error('Kein Zugriff. Bitte registriere dich zuerst.');
                setTimeout(() => router.replace('/'), 3000);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [rawCode, rawName, router]);

    const handleCopy = () => {
        if (!user?.membershipCode) return;
        navigator.clipboard.writeText(user.membershipCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleWalletDownload = () => {
        if (!user?.membershipCode) return;
        window.location.href = `/wallet.php?code=${user.membershipCode}&name=${encodeURIComponent(user.name)}`;
    };

    const handleDownload = async () => {
        if (cardRef.current === null) return;
        try {
            const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
            setImageToDownload(dataUrl);
            setShowImageModal(true);
        } catch (err) {
            console.error('oops, something went wrong!', err);
        }
    };

    const handleReviewSubmit = async () => {
        try {
            await submitReview(user.membershipCode);
            setUser({ ...user, googleReviewStatus: 'PENDING' });
            toast.success('Überprüfung angefordert!');
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-obsidian-base flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-gold/20 border-t-gold rounded-full animate-spin" />
                    <p className="text-gold text-[10px] font-bold uppercase tracking-widest animate-pulse">Lade Profil...</p>
                </div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="min-h-screen bg-obsidian-base flex items-center justify-center p-6">
                <div className="text-center">
                    <p className="text-red-500 font-bold uppercase tracking-widest mb-4">Zugriff Verweigert</p>
                    <Button variant="outline" onClick={() => router.push('/')}>Zurück zur Startseite</Button>
                </div>
            </div>
        );
    }

    // Calculate Non-Linear Progress Math:
    // 0-5 stamps = 40% width (8% per stamp)
    // 6-12 stamps = 40% width (12-5 = 7 stamps, roughly 5.7% per stamp)
    // 13-20 stamps = 20% width (20-12 = 8 stamps, 2.5% per stamp)
    const stamps = user.coupons || 0;
    let progressPct = 0;
    if (stamps <= 5) {
        progressPct = (stamps / 5) * 40;
    } else if (stamps <= 12) {
        progressPct = 40 + ((stamps - 5) / 7) * 40;
    } else if (stamps <= 20) {
        progressPct = 80 + ((stamps - 12) / 8) * 20;
    } else {
        progressPct = 100;
    }

    return (
        <div className="min-h-screen bg-obsidian-base relative overflow-hidden font-sans">
            <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none"></div>

            {/* Dynamic Background Glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-gold/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-orange-600/5 rounded-full blur-[100px] pointer-events-none mix-blend-screen"></div>

            <div className="container mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-20 relative z-10 max-w-4xl">

                {/* Header Block */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="text-[10px] text-gold uppercase tracking-[0.4em] mb-2 font-bold flex items-center gap-2">
                            <Star className="w-3 h-3 fill-gold" /> Black Member
                        </div>
                        <h1 className="text-4xl md:text-5xl font-display font-bold text-white uppercase tracking-tighter">
                            Willkommen, <span className="text-gold">{user.name}</span>
                        </h1>
                    </motion.div>
                    <motion.button
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                        onClick={() => router.push('/')}
                        className="text-[10px] text-gray-500 hover:text-white uppercase tracking-widest flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10"
                    >
                        Logout <ArrowRight className="w-3 h-3" />
                    </motion.button>
                </div>

                {/* Broadcasts Messages */}
                <AnimatePresence>
                    {broadcasts.length > 0 && (
                        <div className="w-full space-y-4 mb-10">
                            {broadcasts.map((b, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                    key={i} className="p-4 md:p-5 bg-gold/10 border border-gold/30 rounded-2xl relative overflow-hidden group"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/20 blur-2xl transform translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"></div>
                                    <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <Zap className="w-4 h-4 text-gold" /> {b.title}
                                    </h4>
                                    <p className="text-sm text-gold/80 font-light leading-relaxed">{b.content}</p>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>

                <div className="grid lg:grid-cols-12 gap-8 md:gap-12">

                    {/* Main Stats & Progress */}
                    <div className="lg:col-span-7 space-y-8 h-full">

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden border border-white/10 shadow-2xl">
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <Flame className="w-32 h-32 text-gold" />
                            </div>

                            <div className="relative z-10 mb-8">
                                <div className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Deine Aktiven Stempel</div>
                                <div className="flex items-end gap-3">
                                    <span className="text-6xl md:text-8xl font-display font-bold text-white leading-none tracking-tighter">{stamps}</span>
                                    <span className="text-gold font-bold uppercase tracking-widest pb-2 md:pb-4 text-sm md:text-base">/ 20</span>
                                </div>
                            </div>

                            {/* Progress Milestones */}
                            <div className="relative z-10">
                                <div className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-2 px-1">
                                    <span>Start</span>
                                    <span>Mug</span>
                                    <span>Döner</span>
                                    <span>Teller</span>
                                </div>

                                {/* Non-Linear Progress Bar */}
                                <div className="w-full h-3 bg-black/50 border border-white/5 rounded-full overflow-hidden relative shadow-inner">
                                    {/* The Fill */}
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(progressPct, 100)}%` }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="h-full bg-gradient-to-r from-amber-500 via-yellow-500 to-gold shadow-[0_0_15px_rgba(255,107,0,0.8)] rounded-full relative"
                                    >
                                        <div className="absolute top-0 right-0 bottom-0 w-full bg-gradient-to-l from-white/30 to-transparent"></div>
                                    </motion.div>
                                </div>
                                <div className="flex justify-between px-1 mt-2">
                                    <div className="text-[9px] text-gray-600 font-mono">0</div>
                                    <div className="text-[9px] text-amber-500 font-mono">5</div>
                                    <div className="text-[9px] text-green-500 font-mono">12</div>
                                    <div className="text-[9px] text-gold font-mono">20</div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Visual Reward Grid */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                            <h3 className="text-[10px] uppercase tracking-widest font-bold text-gray-500 mb-4 px-2">Erreichbare Prämien</h3>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">

                                <div className={`p-4 md:p-5 rounded-2xl border transition-all ${stamps >= 5 ? 'bg-amber-500/10 border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.15)]' : 'bg-white/5 border-white/5 opacity-50'}`}>
                                    <div className="text-2xl mb-2 grayscale-0">☕</div>
                                    <div className="text-white font-bold text-sm">Becher</div>
                                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">5 Stempel</div>
                                </div>

                                <div className={`p-4 md:p-5 rounded-2xl border transition-all ${stamps >= 9 ? 'bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.15)]' : 'bg-white/5 border-white/5 opacity-50'}`}>
                                    <div className="text-2xl mb-2 grayscale-0">🍟</div>
                                    <div className="text-white font-bold text-sm">Pommes</div>
                                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">9 Stempel</div>
                                </div>

                                <div className={`p-4 md:p-5 rounded-2xl border transition-all ${stamps >= 12 ? 'bg-green-500/10 border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.15)]' : 'bg-white/5 border-white/5 opacity-50'}`}>
                                    <div className="text-2xl mb-2 grayscale-0">🎫</div>
                                    <div className="text-white font-bold text-sm">Döner</div>
                                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">12 Stempel</div>
                                </div>

                                <div className={`p-4 md:p-5 rounded-2xl border transition-all ${stamps >= 20 ? 'bg-gold/10 border-gold/40 shadow-[0_0_20px_rgba(255,107,0,0.3)]' : 'bg-white/5 border-white/5 opacity-50'}`}>
                                    <div className="text-2xl mb-2 grayscale-0">🏆</div>
                                    <div className="text-gold font-bold text-sm">Teller</div>
                                    <div className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">20 Stempel</div>
                                </div>

                            </div>
                        </motion.div>

                    </div>

                    {/* Sidebar / Pass */}
                    <div className="lg:col-span-5 flex flex-col items-center lg:items-end">

                        {/* The Physical Card Rendering */}
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="w-full flex justify-center lg:justify-end mb-6">
                            <div ref={cardRef} className="w-full max-w-[340px] md:max-w-[400px] aspect-[1.6/1] card-bg-front p-5 md:p-8 flex flex-col justify-between text-left relative overflow-hidden shadow-2xl rounded-3xl border border-white/10">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-gold/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <div className="font-display font-bold text-xl md:text-2xl text-white tracking-widest uppercase leading-tight">DÖNERHAUS</div>
                                        <div className="text-[9px] uppercase tracking-[0.3em] text-gold mt-1 font-bold">Elite Pass</div>
                                    </div>
                                    <div className="bg-white p-1.5 rounded-lg shadow-xl w-16 h-16 md:w-20 md:h-20">
                                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${user?.membershipCode || 'Donerhaus'}`} className="w-full h-full object-cover" alt="QR" />
                                    </div>
                                </div>
                                <div className="relative z-10 mt-auto">
                                    <div className="text-[8px] md:text-[9px] uppercase tracking-widest text-gray-500 mb-1 font-bold">ID Nummer</div>
                                    <div className="font-mono text-xl md:text-3xl text-white tracking-widest text-glow mb-4">{user?.membershipCode}</div>
                                    <div className="flex justify-between items-end border-t border-white/10 pt-4">
                                        <div>
                                            <div className="text-[8px] uppercase tracking-widest text-gray-500 mb-1">Inhaber</div>
                                            <div className="font-display text-[10px] md:text-sm text-gray-300 uppercase tracking-wider truncate max-w-[150px]">{user?.name}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Quick Actions */}
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="w-full max-w-[340px] md:max-w-[400px] space-y-3">
                            <Button onClick={handleCopy} variant="outline" className="w-full h-12 bg-white/5 border-white/10 text-xs font-bold tracking-widest hover:bg-white hover:text-black hover:border-white transition-all">
                                {copied ? <span className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> KOPIERT!</span> : <span className="flex items-center gap-2"><Copy className="w-4 h-4" /> CODE KOPIEREN</span>}
                            </Button>
                            <Button onClick={handleWalletDownload} variant="gold" className="w-full h-12 text-xs font-bold tracking-widest">
                                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.96.95-2.06 1.92-3.72 1.92-1.61 0-2.14-1.01-4.07-1.01-1.93 0-2.52 1-4.02 1.01-1.58.01-2.82-1.12-3.8-2.55C.44 18.23-1.08 15.42.98 11.75c1.02-1.8 2.86-2.95 4.84-2.95 1.5 0 2.92.95 3.83.95.9 0 2.64-1.15 4.45-1.15 1.61 0 3.01.6 4.02 1.81-3.32 1.76-2.77 6.44.82 7.89-.66 1.76-1.55 3.5-2.89 4.98zM13.03 6.94c.94-1.14 1.57-2.72 1.39-4.3-1.4.06-3.11.95-4.11 2.11-1 1.14-1.88 2.82-1.66 4.3 1.56.12 3.16-.86 4.38-2.11z" /></svg>
                                ZUM APPLE WALLET HINZUFÜGEN
                            </Button>
                            <div className="flex gap-3">
                                <Button onClick={handleDownload} variant="outline" className="flex-1 h-12 bg-white/5 border-white/10 text-[10px] uppercase font-bold tracking-widest">
                                    <Download className="w-3 h-3 mr-2" /> BILD SPEICHERN
                                </Button>
                                <Button onClick={() => window.print()} variant="outline" className="flex-1 h-12 bg-white/5 border-white/10 text-[10px] uppercase font-bold tracking-widest">
                                    <Printer className="w-3 h-3 mr-2" /> DRUCKEN
                                </Button>
                            </div>
                        </motion.div>

                        {/* Google Review Bonus */}
                        {user?.googleReviewStatus === 'NONE' && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="w-full max-w-[340px] md:max-w-[400px] mt-6 p-5 bg-gold/10 border border-gold/30 rounded-2xl group">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center">
                                        <Star className="text-black w-4 h-4 fill-black" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-white uppercase tracking-widest block">+1 Gratis Stempel</span>
                                        <span className="text-[8px] text-gold font-bold uppercase tracking-widest">Google Maps Special</span>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400 mb-5 font-light leading-relaxed">
                                    Bewerte unser Handwerk auf Google Maps und erhalte sofort einen zusätzlichen Stempel auf deine Karte!
                                </p>
                                <a
                                    href="https://search.google.com/local/writereview?placeid=ChIJf0mCBPlXn0cR8p77p3120sA"
                                    target="_blank"
                                    onClick={handleReviewSubmit}
                                    className="flex items-center justify-center gap-2 w-full bg-gold text-black text-xs font-bold py-3.5 rounded-xl hover:bg-white transition-all uppercase tracking-[0.2em]"
                                >
                                    Jetzt Bewerten <ArrowRight className="w-4 h-4" />
                                </a>
                            </motion.div>
                        )}

                    </div>
                </div>

                {/* Modal for iOS Image Download */}
                {showImageModal && imageToDownload && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
                        <div className="bg-obsidian-surface border border-white/10 rounded-3xl p-6 md:p-8 max-w-sm w-full text-center relative shadow-2xl">
                            <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase tracking-tight">Karte Speichern</h3>
                            <p className="text-xs text-gray-400 mb-6 leading-relaxed">Tippe und halte das Bild gedrückt, wähle <b>"In Fotos sichern"</b> aus, um es direkt in deiner Galerie zu speichern.</p>

                            <div className="relative rounded-2xl overflow-hidden border border-white/20 mb-6 shadow-2xl pointer-events-auto">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imageToDownload} alt="VIP Card" className="w-full h-auto select-all" style={{ WebkitTouchCallout: "default" }} />
                            </div>

                            <Button variant="outline" onClick={() => setShowImageModal(false)} className="w-full rounded-full h-12 uppercase tracking-widest font-bold text-xs">
                                Schließen
                            </Button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default function Dashboard() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-obsidian-base flex items-center justify-center"><div className="w-12 h-12 border-2 border-gold/20 border-t-gold rounded-full animate-spin" /></div>}>
            <DashboardContent />
        </Suspense>
    )
}
