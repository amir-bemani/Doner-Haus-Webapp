"use client"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Lock } from 'lucide-react'
import Image from 'next/image'

export const Navbar = () => {
  const pathname = usePathname()

  // Hide navbar on focus routes
  const hiddenRoutes = ['/connect', '/seller', '/admin', '/login']
  if (hiddenRoutes.some(route => pathname.startsWith(route))) return null

  return (
    <nav className="fixed top-0 w-full z-50 py-3 md:py-4 bg-obsidian-base/95 backdrop-blur-xl border-b border-white/5 text-white transition-all">
      <div className="container mx-auto px-4 md:px-6 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 md:gap-4 group cursor-hover bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/20 flex items-center justify-center overflow-hidden group-hover:border-gold transition-colors shrink-0">
            <Image
              src="/logo.jpg"
              alt="Logo"
              width={48}
              height={48}
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
          </div>
          <div className="leading-tight relative group/brand">
            <span className="block font-display font-bold text-sm md:text-lg tracking-widest uppercase">Dönerhaus</span>
            <span className="block text-[7px] md:text-[9px] font-sans tracking-[0.4em] uppercase text-gray-400 group-hover:text-gold transition-colors">Nürnberg</span>
            {/* Liquid Glass Bar */}
            <div className="absolute -bottom-2 left-0 w-full h-[2px] bg-white/10 rounded-full overflow-hidden blur-[0.5px]">
              <div className="w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3 md:gap-6 bg-white/5 backdrop-blur-md px-4 md:px-6 py-2 md:py-3 rounded-full border border-white/10">
          <Link href="/#menu" className="text-[9px] md:text-[10px] font-bold font-display tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.3em] hover:text-gold transition-colors uppercase">Menü</Link>
          <Link href="/#about" className="text-[9px] md:text-[10px] font-bold font-display tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.3em] hover:text-gold transition-colors uppercase">Location</Link>
          <Link href="/club/register" className="text-[9px] md:text-[10px] font-bold font-display tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.3em] text-gold hover:text-white transition-colors uppercase">Loyalty</Link>

          <div className="flex gap-2 items-center ml-2 border-l border-white/10 pl-3 md:pl-4">
            <a href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" className="text-gray-400 hover:text-gold transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
          </div>
        </div>
      </div>
    </nav>
  )
}
