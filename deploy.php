<?php
$zipFile = 'final_site_update.zip';
$extractPath = './';

if (!file_exists($zipFile)) {
    die("<h2 style='color:red;'>❌ Error: $zipFile not found! Upload it first.</h2>");
}

$zip = new ZipArchive;
if ($zip->open($zipFile) === TRUE) {
    for ($i = 0; $i < $zip->numFiles; $i++) {
        $filename = $zip->getNameIndex($i);
        $fixedName = str_replace('\\', '/', $filename);
        
        if (substr($fixedName, -1) == '/') {
            if (!is_dir($extractPath . $fixedName)) {
                mkdir($extractPath . $fixedName, 0755, true);
            }
        } else {
            $dir = dirname($fixedName);
            if ($dir !== '.' && $dir !== '') {
                if (!is_dir($extractPath . $dir)) {
                    mkdir($extractPath . $dir, 0755, true);
                }
            }
            
            $content = $zip->getFromIndex($i);
            if ($content !== false) {
                file_put_contents($extractPath . $fixedName, $content);
            }
        }
    }
    $zip->close();
    
    echo "<h1 style='color:green;text-align:center;'>✅ سایت با تمام تغییرات (لوگو، دکمه، دوربین، آیفون، دیتا) آپدیت شد!</h1>";
    echo "<h3 style='text-align:center;'>رفرش کنید: <a href='https://doenerhaus-nuernberg.de'>https://doenerhaus-nuernberg.de</a></h3>";
    
    unlink($zipFile);
    unlink(__FILE__);
} else {
    echo "<h2 style='color:red;'>❌ Failed to open $zipFile.</h2>";
}
?>
