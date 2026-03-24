import os
import glob

html_dir = "d:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/_next/static/chunks/app"
js_files = []
for root, dirs, files in os.walk(html_dir):
    for file in files:
        if file.endswith('.js'):
            js_files.append(os.path.join(root, file))

replacements = {
    # Wallet API Fixes
    'window.location.href="/api/wallet?code=".concat(C.membershipCode,"&name=").concat(encodeURIComponent(C.name))': '(async()=>{try{let _r=await fetch("https://api.walletwallet.dev/api/pkpass",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer ww_live_8cc3154923a47f70d1d48d043d7565d0"},body:JSON.stringify({barcodeValue:C.membershipCode,barcodeFormat:"QR",title:"Dönerhaus Nürnberg",label:"Name",value:C.name,colorPreset:"dark"})});if(!_r.ok)throw new Error("API Error");let _b=await _r.blob(),_u=window.URL.createObjectURL(_b),_a=document.createElement("a");_a.href=_u;_a.download="donerhaus.pkpass";_a.click();window.URL.revokeObjectURL(_u)}catch(_err){console.error(_err);alert("Fehler bei der Wallet-Erstellung")}})()',
    'window.location.href="/api/wallet?code=".concat(j,"&name=").concat(encodeURIComponent(e.name))': '(async()=>{try{let _r=await fetch("https://api.walletwallet.dev/api/pkpass",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer ww_live_8cc3154923a47f70d1d48d043d7565d0"},body:JSON.stringify({barcodeValue:j,barcodeFormat:"QR",title:"Dönerhaus Nürnberg",label:"Name",value:e.name,colorPreset:"dark"})});if(!_r.ok)throw new Error("API Error");let _b=await _r.blob(),_u=window.URL.createObjectURL(_b),_a=document.createElement("a");_a.href=_u;_a.download="donerhaus.pkpass";_a.click();window.URL.revokeObjectURL(_u)}catch(_err){console.error(_err);alert("Fehler bei der Wallet-Erstellung")}})()',
    
    # iOS Image Save Fixes
    'a=document.createElement("a");a.download="donerhaus-vip-card-".concat(null==C?void 0:C.membershipCode,".png"),a.href=e,a.click()': 'a=document.createElement("a");a.download="donerhaus-vip-card-".concat(null==C?void 0:C.membershipCode,".png"),a.href=e;if(navigator.share&&navigator.canShare){try{let _r=await fetch(e),_b=await _r.blob(),_f=new File([_b],a.download,{type:"image/png"});if(navigator.canShare({files:[_f]})){await navigator.share({files:[_f]});return}}catch(x){}}a.click()',
    't=document.createElement("a");t.download="donerhaus-vip-card-".concat(j,".png"),t.href=e,t.click()': 't=document.createElement("a");t.download="donerhaus-vip-card-".concat(j,".png"),t.href=e;if(navigator.share&&navigator.canShare){try{let _r=await fetch(e),_b=await _r.blob(),_f=new File([_b],t.download,{type:"image/png"});if(navigator.canShare({files:[_f]})){await navigator.share({files:[_f]});return}}catch(x){}}t.click()',
    
    # Storage Persistence Fixes
    'let e={Customer:[],Broadcast:[],AuditLog:[]}': 'let e;try{e=JSON.parse(localStorage.getItem("dh_mock"))||{Customer:[],Broadcast:[],AuditLog:[]}}catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}}',
    't.push(e),{data:e,error:null}': 't.push(e),localStorage.setItem("dh_mock",JSON.stringify(e)),{data:e,error:null}',
    's.push(e),{data:e,error:null}': 's.push(e),localStorage.setItem("dh_mock",JSON.stringify(e)),{data:e,error:null}',
    '{data:t[e],error:null}': 'localStorage.setItem("dh_mock",JSON.stringify(e)),{data:t[e],error:null}',
    '{data:s[e],error:null}': 'localStorage.setItem("dh_mock",JSON.stringify(e)),{data:s[e],error:null}',
    
    # Translations
    '"Full Name"': '"Vollständiger Name"',
    '"e.g. Max Mustermann"': '"z.B. Max Mustermann"',
    '"Phone Number"': '"Handynummer"',
    '"REGISTER NOW"': '"JETZT REGISTRIEREN"',
    '"REGISTERING..."': '"REGISTRIERUNG..."',
    '"Privilege "': '"Privileg "',
    '"Activated"': '"Aktiviert"',
    '"Unlock exclusive privileges. Collect stamps, enjoy rewards."': '"Schalte exklusive Privilegien frei. Sammle Stempel, genieße Belohnungen."',
    '"Elite"': '"Elite"',
    '"Save as Image"': '"Als Bild speichern"',
    '"Copy Code"': '"Code kopieren"',
    '"Copied!"': '"Kopiert!"',
    '"Apple Wallet"': '"Apple Wallet"',
    '"Print"': '"Drucken"',
    '"Elite Member"': '"Elite Mitglied"',
    '"Next Reward: Free Mug (5)"': '"Nächste Belohnung: Gratis Becher (5)"',
    '"Next Reward: "': '"Nächste Belohnung: "',
    '"Free Mug (5)"': '"Gratis Becher (5)"',
    '"Free Fries (9)"': '"Gratis Pommes (9)"',
    '"Free D\\xf6ner (12)"': '"Gratis D\\xf6ner (12)"',
    '"D\\xf6ner Teller (20)"': '"D\\xf6ner Teller (20)"',
    '"Membership ID"': '"Mitglieds-ID"',
    '"Stamps"': '"Stempel"',
    '" Back to Home"': '" Zurück zur Startseite"',
    '"Prestige Membership"': '"Prestige Mitgliedschaft"',
    '"Join the "': '"Werde Teil der "',
    '"Taste the Excellence"': '"Schmecke die Exzellenz"'
}

for js_file in js_files:
    with open(js_file, 'r', encoding='utf-8') as f:
        content = f.read()
    original = content
    for k, v in replacements.items():
        if k in content:
            print(f"Found match: {k[:30]}... in {js_file.split('/')[-1]}")
            content = content.replace(k, v)
        elif '&name=' in k and '&name=' in content: # Fallback if spacing was slightly off
            pass

    if original != content:
        with open(js_file, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Updated", js_file)

print("Done")
