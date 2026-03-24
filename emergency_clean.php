<?php
$dir = __DIR__;

function deleteDirectory($dirPath) {
    if (!is_dir($dirPath)) {
        return;
    }
    if (substr($dirPath, strlen($dirPath) - 1, 1) != '/') {
        $dirPath .= '/';
    }
    $files = glob($dirPath . '*', GLOB_MARK);
    foreach ($files as $file) {
        if (is_dir($file)) {
            deleteDirectory($file);
        } else {
            @unlink($file);
        }
    }
    @rmdir($dirPath);
}

// Subdirectories to clean
$dirs_to_clean = ['assets', '_next', 'club', 'pics', '.next', 'out'];

foreach ($dirs_to_clean as $d) {
    $path = $dir . '/' . $d;
    if (file_exists($path)) {
        deleteDirectory($path);
        echo "Deleted directory: $d<br>";
    }
}

// Individual files to clean
$files = glob($dir . '/*.{html,txt,json,js,css}', GLOB_BRACE);
foreach ($files as $file) {
    if (is_file($file)) {
        @unlink($file);
        echo "Deleted file: " . basename($file) . "<br>";
    }
}

echo "<br><b>CLEANUP FINISHED!</b><br>";
echo "Now you can upload final_site_update.zip and run deploy.php";
?>
