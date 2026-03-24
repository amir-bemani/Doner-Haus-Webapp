import os

def fix_js_files(directory):
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith('.js'):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()

                old_content = content
                
                # We originally replaced 'let e={...}' with 'let e; try {...} catch(x) {...}'
                # which left ',s=function...' as the next token. Then we manually did:
                # content = content.replace('catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}}', 'catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}};let ')
                # This made it `;let ,s=function` which is invalid.
                
                # So we want to find any remaining `catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}},s=function`
                # and replace with `catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}};let s=function`
                content = content.replace('catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}},s=function', 'catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}};let s=function')
                content = content.replace('catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}};let ,s=function', 'catch(x){e={Customer:[],Broadcast:[],AuditLog:[]}};let s=function')

                if content != old_content:
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print("Fixed:", path)

fix_js_files('final_site_update_v2')
