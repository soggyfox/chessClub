<?php
    $GLOBALS['root'] = dirname(dirname(__FILE__));
    $GLOBALS['upload_directory'] = $GLOBALS['root'] . '/millenium/uploads/';
    $error = false;
    $message = '';
    $uploadfileType = '';
    $fileType = '';
    $targetfile = '';

    function uploadFile($uploadType) {

        if ($uploadType == 'EntryForm') {

            $fileType = 'pdf';
            $targetfile = "EntryForm.pdf";
            $target_dir = $GLOBALS['root'] . '/millenium/pdf/';
        }

        else if ($uploadType == 'Paypal') {

            $fileType = 'html';
            $targetfile = "paypal.html";
            $target_dir = $GLOBALS['root'] . '/millenium/';}

        else if ($uploadType == 'Draw') {

            $fileType = 'htm';
            $targetfile = "draw.htm";
            $target_dir = $GLOBALS['root'] . '/millenium/draw/' .$_POST['section'] . '/' . $_POST['round'] . '/';}

        else if ($uploadType == 'Draw') {

            $fileType = 'htm';
            $targetfile = "draw.htm";
            $target_dir = $GLOBALS['root'] . '/millenium/draw/' .$_POST['section'] . '/' . $_POST['round'] . '/';}

         else if ($uploadType == 'FinalStandings') {

            $fileType = 'htm';
            $targetfile = "result.html";
            $target_dir = $GLOBALS['root'] . '/millenium/results/' .$_POST['year'] . '/' . $_POST['section'] . '/';}


        foreach($_FILES as $file) {

            $filename = basename($file['name']);
            $fileType = pathinfo($filename, PATHINFO_EXTENSION);

            try {
                if ($uploadfileType != $filetype) {

                    $message = 'Sorry, only ' . $filetype . ' files are allowed.';
                    $error = true;}

                else if (move_uploaded_file($file['tmp_name'], $GLOBALS['upload_directory'].$filename)) {

                    if ($uploadType == 'Draw' || $uploadType == 'FinalStandings')
                        parseUploadFile($filename);

                    if (rename($GLOBALS['upload_directory'].$filename, $target_dir . $targetfile)) {
                        $message = "Success - File moved to target directory" ;

                        if ($uploadType == 'Draw')
                            createLog($_POST['section'], substr($_POST['round'],-1), $file['name']);}
                    else {
                        $message = "Error - File not  moved to target directory" ;
                        $error = true;}

                       }

                else {
                    $error = true;
                    $message = "Error - File not uploaded";  }}

            catch (Exception $e) {
                $error = true;
                $message = $e->getMessage(); }

            echo json_encode(array('Error' => $error, 'Message' => $message, 'FileType' => $fileType, 'Target_Dir' => $target_dir));}
    }

    function createLog($section, $round, $filename) {

        $logDir = $GLOBALS['root'] . '/millenium/log/';

        $xml = new DOMDocument('1.0', 'UTF-8');

        if (file_exists($logDir.'logFile.xml'))
            $xml -> load($logDir.'logFile.xml');
        else
            $xml -> loadXML("<Log/>");

        $Log = $xml -> documentElement;
        $Entry = $xml -> createElement("Entry");
        $Log -> appendChild($Entry);

        $Date = $xml -> createElement("Date", date('Y-m-d H:i:s'));
        $Entry -> appendChild($Date);

        $Section = $xml -> createElement("Section", $section);
        $Entry -> appendChild($Section);

        $Round = $xml -> createElement("Round", $round);
        $Entry -> appendChild($Round);

        $Filename = $xml -> createElement("Filename", $filename);
        $Entry -> appendChild($Filename);

        $xml -> formatOutput = true;

        try {
            $xml -> save($logDir.'logFile.xml');
        }
        catch (Exception $e) {
            $error = true;
            $message = $e->getMessage(); }

     }

    function parseUploadFile($uploadfilename) {

        $search  = array('á', 'é', 'í', 'ó', 'ú','ö');
        $replace = array('&#225;', '&#233;', '&#237;', '&#243;', '&#250;','&#246;');

        $file_contents = utf8_encode(file_get_contents($GLOBALS['upload_directory'] .$uploadfilename));

        $startposn = strpos($file_contents,"</h2>");
        $endposn = strpos($file_contents,"</body>");

        $file_contents = substr($file_contents, $startposn, $endposn);
        $file_contents = str_replace($search, $replace, $file_contents);

        file_put_contents($GLOBALS['upload_directory'] .$uploadfilename, $file_contents);
    }


?>
