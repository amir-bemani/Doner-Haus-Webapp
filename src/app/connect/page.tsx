"use client"
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Star, Users, ArrowRight, Instagram, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/Card'

export default function ConnectPage() {
  return (
    <div className="min-h-screen bg-obsidian-base flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-gold/5 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[360px] relative z-10 flex flex-col items-center"
      >
        {/* Logo */}
        <div className="relative w-28 h-28 mb-12 group">
          <div className="absolute inset-0 bg-gold rounded-full blur-2xl opacity-0 group-hover:opacity-20 transition-opacity"></div>
          <Image
            src="/logo.jpg"
            alt="Dönerhaus Logo"
            fill
            className="object-cover rounded-full border border-white/10 relative z-10"
          />
        </div>

        <h1 className="font-display text-3xl font-bold text-white mb-2 uppercase tracking-widest text-center">Dönerhaus</h1>
        <p className="text-gold text-[10px] font-bold uppercase tracking-[0.5em] mb-16">Nürnberg Elite</p>

        <div className="w-full space-y-4">
          <div className="text-center mb-6">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Trete dem Club bei für exklusive Rewards</span>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.2)]">5</div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Reward</div>
                <div className="text-white font-bold text-xs">Free Mug</div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.2)]">9</div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Reward</div>
                <div className="text-white font-bold text-xs">Free Fries</div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.4)]">12</div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Reward</div>
                <div className="text-white font-bold text-xs">Free Döner</div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent"></div>
              <div className="w-8 h-8 rounded-full bg-obsidian-surface flex items-center justify-center font-display font-bold text-gold text-sm shadow-[0_0_10px_rgba(255,107,0,0.6)] relative z-10">20</div>
              <div className="relative z-10">
                <div className="text-[9px] uppercase tracking-widest text-gold font-bold flex items-center gap-1">Ultimate</div>
                <div className="text-white font-bold text-xs">Döner Teller</div>
              </div>
            </div>
          </div>

          <Link href="/club/register" className="block group">
            <Card className="p-6 flex items-center justify-between hover:bg-white hover:text-black transition-all group cursor-pointer border-white/10">
              <div className="flex items-center gap-4">
                <Users className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                <span className="font-display text-[10px] font-bold uppercase tracking-widest">Elite Club Beitreten</span>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Card>
          </Link>

          <Link href="https://maps.app.goo.gl/mrrNnmAd2wxpks1m7?g_st=ic" target="_blank" className="block group">
            <Card className="p-6 flex items-center justify-between hover:bg-white hover:text-black transition-all group cursor-pointer border-white/10">
              <div className="flex items-center gap-4">
                <MapPin className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                <span className="font-display text-[10px] font-bold uppercase tracking-widest">Find our Location</span>
              </div>
              <ArrowRight className="w-4 h-4" />
            </Card>
          </Link>

          <Link href="https://search.google.com/local/writereview?placeid=ChIJf0mCBPlXn0cR8p77p3120sA" target="_blank" className="block group">
            <Card className="p-6 flex flex-col items-center justify-center hover:bg-white hover:text-black transition-all group cursor-pointer border-white/10 relative overflow-hidden gap-3">
              <div className="bg-gold text-black text-[10px] font-bold px-4 py-1 uppercase tracking-[0.2em] rounded-full border border-gold/30 shadow-[0_0_15px_rgba(255,107,0,0.3)]">+1 Stempel</div>
              <div className="flex items-center gap-4 w-full justify-between">
                <div className="flex items-center gap-4">
                  <Star className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  <span className="font-display text-[10px] font-bold uppercase tracking-widest">Google Bewertung</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Card>
          </Link>

          <div className="pt-4">
            <div className="text-center mb-4">
              <span className="text-[10px] bg-gold/20 text-gold px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-gold/30">+1 Stempel fürs Folgen</span>
            </div>
            <div className="flex items-center justify-center gap-4">
              <Link href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-1 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
              </Link>
              <Link href="https://www.tiktok.com/@doenerhaus_nuernberg?is_from_webapp=1&sender_device=pc" target="_blank" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-1 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></svg>
              </Link>
              <Link href="https://www.facebook.com/doenerhausnuernberg/" target="_blank" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black hover:border-gold hover:-translate-y-1 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-20 text-center">
          <p className="text-gray-600 text-[8px] font-bold uppercase tracking-[0.4em]">Crafted for Perfection</p>
        </div>
      </motion.div>
    </div>
  )
}
