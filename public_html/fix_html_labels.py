import os
import glob

html_dir = "d:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html"
html_files = glob.glob(os.path.join(html_dir, '**', '*.html'), recursive=True)

replacements = {
    'Full Name': 'Vollständiger Name',
    'Phone Number': 'Handynummer',
    'e.g. Max Mustermann': 'z.B. Max Mustermann',
    'Elite Member': 'Elite Mitglied',
    '>Reward<': '>Belohnung<'
}

for html_path in html_files:
    try:
        with open(html_path, 'r', encoding='utf-8') as f:
            html = f.read()
            
        original = html
        for k, v in replacements.items():
            html = html.replace(k, v)
        
        if html != original:
            with open(html_path, 'w', encoding='utf-8') as f:
                f.write(html)
            print("Updated", html_path)
    except Exception as e:
        pass
