import os
import re

page_tsxs = [
    'd:/D-ner-Haus-main (2)/D-ner-Haus-main/src/app/page.tsx',
    'd:/D-ner-Haus-main (2)/D-ner-Haus-main/src/app/club/register/page.tsx'
]

translations = {
    # Texts
    '"Full Name"': '"Vollständiger Name"',
    '"Phone Number"': '"Handynummer"',
    '"e.g. Max Mustermann"': '"z.B. Max Mustermann"',
    'Taste the Excellence': 'Schmecke die Exzellenz',
    'PREMIUM QUALITY': 'PREMIUM QUALITÄT',
    '100% FRESH MEAT': '100% FRISCHES FLEISCH',
    'HANDCRAFTED': 'HANDGEMACHT',
    'Exclusive Access': 'Exklusiver Zugang',
    'Reward</div>': 'Belohnung</div>',
    'Free Fries': 'Gratis Pommes',
    'Free Mug': 'Gratis Becher',
    'Free Döner': 'Gratis Döner',
    'Ultimate <Star': 'Ultimativ <Star',
    'Ultimate</div>': 'Ultimativ</div>',
    'JOIN NOW & GET FREE FRIES': 'JETZT REGISTRIEREN',
    'Elite Member': 'Elite Mitglied',
    "'GUEST USER'": "'GAST'",
    'Member Name': 'Mitgliedsname',
    'Membership ID': 'Mitglieds-ID',
    'Signature Collection': 'Signature Kollektion',
    'Masterpiece <br /> <span className="text-outline">Menu</span>': 'Meisterwerk <br /> <span className="text-outline">Menü</span>',
    'Our Philosophy': 'Unsere Philosophie',
    'Driven by <br /> <span className="text-gold">Passion.</span>': 'Angetrieben von <br /> <span className="text-gold">Leidenschaft.</span>',
    ">CHECK<": ">PRÜFEN<",
    "'CHECK'": "'PRÜFEN'",
    "Free Mug (5)": "Gratis Becher (5)",
    "Free Fries (9)": "Gratis Pommes (9)",
    "Free Döner (12)": "Gratis Döner (12)",
    "Döner Teller (20)": "Döner Teller (20)",
    "Save as Image": "Als Bild speichern",
    "Bild Speichern": "Als Bild speichern",
    "Copy Code": "Code kopieren",
    "Code Kopieren": "Code kopieren",
    "Copied!": "Kopiert!",
    "Print": "Drucken",
    "Stamps</div>": "Stempel</div>",
    "Back to Home": "Zurück zur Startseite",
    "Prestige Membership": "Prestige Mitgliedschaft",
    'Join the <br/> <span className="text-outline">Elite</span>': 'Werde Teil der <br/> <span className="text-outline">Elite</span>',
    'Tritt der <br /> <span className="text-outline">Elite</span> bei': 'Werde Teil der <br /> <span className="text-outline">Elite</span>',
    "Unlock exclusive privileges. Collect stamps, enjoy rewards.": "Schalte exklusive Privilegien frei. Sammle Stempel, genieße Belohnungen."
}

for tsx_path in page_tsxs:
    if os.path.exists(tsx_path):
        with open(tsx_path, 'r', encoding='utf-8') as f:
            content = f.read()
            
        old_content = content
        
        # Apply translations
        for k, v in translations.items():
            content = content.replace(k, v)
        
        # 1. IOS logic for "Save as Image" native sharing fallback
        # In generic JS
        if 'link.click();' in content and 'const dataUrl = await toPng' in content:
            # We will regex replace the download block to include navigator.share capability
            new_logic = """
      const link = document.createElement('a');
      link.download = `donerhaus-vip-card-${membershipCode || user?.membershipCode}.png`;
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
            """
            
            # Remove existing link logic carefully. Wait, in page.tsx:
            content = re.sub(
                r"const link = document\.createElement\('a'\);\s+link\.download = [^;]+;\s+link\.href = dataUrl;\s+link\.click\(\);",
                new_logic.strip(),
                content,
                flags=re.MULTILINE
            )
            
            # In club/register/page.tsx, it's slightly different
            content = re.sub(
                r"const isIOS = /iPad\|iPhone\|iPod/\.test\(navigator\.userAgent\);\s+if \(isIOS\) \{[\s\S]*?else \{\s*const link = document\.createElement\('a'\);\s+link\.download = [^;]+;\s+link\.href = dataUrl;\s+link\.click\(\);\s*\}",
                new_logic.strip(),
                content,
                flags=re.MULTILINE
            )

        # 2. Fix the "check" button on mobile (add shrink-0 min-w-max)
        if 'className="rounded-full px-3 py-1.5 h-auto text-[9px] md:text-xs font-bold whitespace-nowrap whitespace-pre"' in content:
            content = content.replace('className="rounded-full px-3 py-1.5 h-auto text-[9px] md:text-xs font-bold whitespace-nowrap whitespace-pre"', 'className="rounded-full px-3 py-1.5 h-auto text-[9px] md:text-xs font-bold whitespace-nowrap whitespace-pre shrink-0 min-w-max"')
            
        if content != old_content:
            with open(tsx_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Updated {tsx_path}")

# Now update the Footer.tsx
footer_path = 'd:/D-ner-Haus-main (2)/D-ner-Haus-main/src/components/Footer.tsx'
if os.path.exists(footer_path):
    with open(footer_path, 'r', encoding='utf-8') as f:
        footer = f.read()

    new_socials = """
        <div className="flex items-center gap-4">
          <a href="https://maps.app.goo.gl/ti7Co6ecNBh9XnYB6?g_st=ic" target="_blank" className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-white hover:bg-gold hover:text-black hover:border-gold transition-all mr-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" className="w-4 h-4 text-gold group-hover:text-black"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
            Bewerten Sie uns
          </a>
          <a href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" className="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
          </a>
          <a href="https://www.tiktok.com/@doenerhaus_nuernberg?is_from_webapp=1&sender_device=pc" target="_blank" className="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a3 3 0 0 1-3-3v11a4 4 0 1 1-6-3.85V11z"></path></svg>
          </a>
          <a href="https://www.facebook.com/doenerhausnuernberg/" target="_blank" className="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
          </a>
        </div>
    """

    footer = re.sub(
        r'<div className="flex gap-6">.*?</div></div>',
        new_socials.strip() + '\n      </div>',
        footer,
        flags=re.DOTALL
    )

    with open(footer_path, 'w', encoding='utf-8') as f:
        f.write(footer)
    print("Updated Footer.tsx")
