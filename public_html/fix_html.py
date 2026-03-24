import os

html_files = [
    'd:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/register.html',
    'd:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/club/register.html',
]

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
    '>Ultimate <': '>Ultimativ <',
    '>Ultimate<': '>Ultimativ<',
    '>JOIN NOW &amp; GET FREE FRIES<': '>JETZT BEITRETEN &amp; GRATIS POMMES SICHERN<',
    '>Elite Member<': '>Elite Mitglied<',
    '>GUEST USER<': '>GAST<',
    '>Member Name<': '>Mitgliedsname<',
    '>Membership ID<': '>Mitglieds-ID<',
    '>Signature Collection<': '>Signature Kollektion<',
    '>Masterpiece <': '>Meisterwerk <',
    '>Menu<': '>Menü<',
    '>Our Philosophy<': '>Unsere Philosophie<',
    '>Driven by <': '>Angetrieben von <',
    '>Passion.<': '>Leidenschaft.<',
    '>CHECK<': '>PRÜFEN<',
    '"Full Name"': '"Vollständiger Name"',
    '"e.g. Max Mustermann"': '"z.B. Max Mustermann"',
    '"Phone Number"': '"Handynummer"',
    '>REGISTER NOW<': '>JETZT REGISTRIEREN<',
    '>REGISTERING...<': '>REGISTRIERUNG...<',
    '>Privilege <': '>Privileg <',
    '>Activated<': '>Aktiviert<',
    '>Unlock exclusive privileges. Collect stamps, enjoy rewards.<': '>Schalte exklusive Privilegien frei. Sammle Stempel, genieße Belohnungen.<',
    '>Elite<': '>Elite<',
    '>Save as Image<': '>Als Bild speichern<',
    '>Copy Code<': '>Code kopieren<',
    '>Copied!<': '>Kopiert!<',
    '>Apple Wallet<': '>Apple Wallet<',
    '>Print<': '>Drucken<',
    '>Next Reward: Free Mug (5)<': '>Nächste Belohnung: Gratis Becher (5)<',
    '>Next Reward: <': '>Nächste Belohnung: <',
    '>Stamps<': '>Stempel<',
    '> Back to Home<': '> Zurück zur Startseite<',
    '>Prestige Membership<': '>Prestige Mitgliedschaft<',
    '>Join the <': '>Werde Teil der <',
    '>Taste the Excellence<': '>Schmecke die Exzellenz<'
}

for html_path in html_files:
    if os.path.exists(html_path):
        with open(html_path, 'r', encoding='utf-8') as f:
            html = f.read()
        
        for k, v in replacements.items():
            html = html.replace(k, v)
            html = html.replace(k.replace('&amp;', '&'), v.replace('&amp;', '&'))
        
        with open(html_path, 'w', encoding='utf-8') as f:
            f.write(html)
        print("Updated", html_path)
    else:
        print("Not found", html_path)
