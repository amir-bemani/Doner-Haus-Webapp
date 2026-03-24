import re
import os

html_path = 'index.html'

with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Text translations
replacements = {
    '>Taste the Excellence<': '>Schmecke die Exzellenz<',
    '>Kebab<': '>Kebab<',
    '>Re<': '>Neu<',
    '>Defined<': '>Definiert<',
    '>JOIN THE CLUB<': '>CLUB BEITRETEN<',
    '> FIND US<': '> FINDE UNS<',
    '>PREMIUM QUALITY<': '>PREMIUM QUALITÄT<',
    '>100% FRESH MEAT<': '>100% FRISCHES FLEISCH<',
    '>HANDCRAFTED<': '>HANDGEMACHT<',
    '>Exclusive Access<': '>Exklusiver Zugang<',
    '>Reward<': '>Belohnung<',
    '>Free Mug<': '>Gratis Becher<',
    '>Free Fries<': '>Gratis Pommes<',
    '>Free Döner<': '>Gratis Döner<',
    '>Free Mug (5)<': '>Gratis Becher (5)<',
    '>Ultimate ': '>Ultimativ ',
    '>JOIN NOW &amp; GET FREE FRIES<': '>JETZT BEITRETEN &amp; GRATIS POMMES SICHERN<',
    '>Elite Member<': '>Elite Mitglied<',
    '>GUEST USER<': '>GAST<',
    '>Member Name<': '>Mitgliedsname<',
    '>Membership ID<': '>Mitglieds-ID<',
    '>Signature Collection<': '>Signature Kollektion<',
    '>Masterpiece<': '>Meisterwerk<',
    '>Menu<': '>Menü<',
    '>Our Philosophy<': '>Unsere Philosophie<',
    '>Driven by <': '>Angetrieben von <',
    '>Passion.<': '>Leidenschaft.<',
    '>CHECK<': '>PRÜFEN<'
}

for k, v in replacements.items():
    html = html.replace(k, v)
    html = html.replace(k.replace('&amp;', '&'), v.replace('&amp;', '&'))

# 1. Mobile Check button squashing fix
html = html.replace(
    'class="jsx-72ebf42d99ca1be3 text-[9px] font-bold text-gold uppercase tracking-[0.3em] whitespace-nowrap ml-4"',
    'class="jsx-72ebf42d99ca1be3 hidden md:block text-[9px] font-bold text-gold uppercase tracking-[0.3em] whitespace-nowrap ml-4"'
) # already has hidden md:block, so it is just missing on mobile. Text is CHECK.
html = re.sub(
    r'(<button class="btn-magnetic uppercase tracking-widest[^>]*?)(" type="submit">)',
    r'\1 shrink-0\2',
    html
)

# 2. Logo placement adjustment
html = html.replace(
    'relative w-[85vw] md:w-[50vw] aspect-square scale-logo mix-blend-screen',
    'relative w-[85vw] md:w-[50vw] aspect-square scale-logo mix-blend-screen -mt-24 md:-mt-32'
)

# 3. Social Media and Google Maps in Footer
new_footer_socials = """
<div class="flex items-center gap-4">
    <a href="https://maps.app.goo.gl/mrrNnmAd2wxpks1m7?g_st=ic" target="_blank" class="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-white hover:bg-gold hover:text-black hover:border-gold transition-all mr-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" class="w-4 h-4 text-gold group-hover:text-black"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
        Bewerten Sie uns
    </a>
    <a href="https://www.instagram.com/doenerhaus_nuernberg?igsh=eGdybHloajNlM3Fp" target="_blank" class="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
    </a>
    <a href="https://www.tiktok.com/@doenerhaus_nuernberg?is_from_webapp=1&sender_device=pc" target="_blank" class="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a3 3 0 0 1-3-3v11a4 4 0 1 1-6-3.85V11z"></path></svg>
    </a>
    <a href="https://www.facebook.com/doenerhausnuernberg/" target="_blank" class="text-gray-500 hover:text-gold transition-transform hover:scale-125 cursor-hover">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
    </a>
</div>
"""
# Replace the current social media block
html = re.sub(
    r'<div class="flex gap-6">.*?</div></div></footer>',
    new_footer_socials + '</div></footer>',
    html,
    flags=re.DOTALL
)

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

print("index.html updated successfully!")
