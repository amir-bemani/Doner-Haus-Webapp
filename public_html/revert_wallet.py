import os
import glob
import shutil

# Copy wallet.php to public_html
src_wallet = 'd:/D-ner-Haus-main (2)/D-ner-Haus-main/wallet.php'
os.makedirs('d:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/api', exist_ok=True)
shutil.copy(src_wallet, 'd:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/wallet.php')
shutil.copy(src_wallet, 'd:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/api/wallet.php')

html_dir = "d:/D-ner-Haus-main (2)/D-ner-Haus-main/public_html/_next/static/chunks/app"
js_files = []
for root, dirs, files in os.walk(html_dir):
    for file in files:
        if file.endswith('.js'):
            js_files.append(os.path.join(root, file))

replacements = {
    '(async()=>{try{let _r=await fetch("https://api.walletwallet.dev/api/pkpass",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer ww_live_8cc3154923a47f70d1d48d043d7565d0"},body:JSON.stringify({barcodeValue:C.membershipCode,barcodeFormat:"QR",title:"Dönerhaus Nürnberg",label:"Name",value:C.name,colorPreset:"dark"})});if(!_r.ok)throw new Error("API Error");let _b=await _r.blob(),_u=window.URL.createObjectURL(_b),_a=document.createElement("a");_a.href=_u;_a.download="donerhaus.pkpass";_a.click();window.URL.revokeObjectURL(_u)}catch(_err){console.error(_err);alert("Fehler bei der Wallet-Erstellung")}})()': 'window.location.href="/wallet.php?code=".concat(C.membershipCode,"&name=").concat(encodeURIComponent(C.name))',
    '(async()=>{try{let _r=await fetch("https://api.walletwallet.dev/api/pkpass",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer ww_live_8cc3154923a47f70d1d48d043d7565d0"},body:JSON.stringify({barcodeValue:j,barcodeFormat:"QR",title:"Dönerhaus Nürnberg",label:"Name",value:e.name,colorPreset:"dark"})});if(!_r.ok)throw new Error("API Error");let _b=await _r.blob(),_u=window.URL.createObjectURL(_b),_a=document.createElement("a");_a.href=_u;_a.download="donerhaus.pkpass";_a.click();window.URL.revokeObjectURL(_u)}catch(_err){console.error(_err);alert("Fehler bei der Wallet-Erstellung")}})()': 'window.location.href="/wallet.php?code=".concat(j,"&name=").concat(encodeURIComponent(e.name))'
}

for js_file in js_files:
    with open(js_file, 'r', encoding='utf-8') as f:
        content = f.read()
    original = content
    for k, v in replacements.items():
        if k in content:
            print(f"Found match to revert Wallet in {js_file.split('/')[-1]}")
            content = content.replace(k, v)

    if original != content:
        with open(js_file, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Updated", js_file)

print("Done Wallet Revert")
