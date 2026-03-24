"use client"
import { usePathname } from 'next/navigation'

export const Footer = () => {
  const pathname = usePathname()
  const hiddenRoutes = ['/connect', '/seller', '/admin', '/login']
  if (hiddenRoutes.some(route => pathname.startsWith(route))) return null

  return (
    <footer className="py-12 border-t border-white/5 bg-obsidian-surface relative z-10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <div className="font-display font-bold text-xl text-white tracking-widest uppercase">Dönerhaus</div>
          <div className="text-[9px] text-gray-500 mt-2 uppercase tracking-widest">© 2026 Nürnberg. All Rights Reserved.</div>
        </div>
        <div className="flex gap-6">
          <a href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" className="text-gray-500 hover:text-gold transition-colors cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
          </a>
          <a href="https://www.tiktok.com/@doenerhaus_nuernberg?is_from_webapp=1&sender_device=pc" target="_blank" className="text-gray-500 hover:text-gold transition-colors cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" /></svg>
          </a>
          <a href="https://www.facebook.com/doenerhausnuernberg/" target="_blank" className="text-gray-500 hover:text-gold transition-colors cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
