<?php

$root = dirname(dirname(__FILE__));
$filetocopy = $root . '/millenium/draw/draw.htm';
$section = array('senior/', 'intermediate/', 'junior/');
$message = 'Draw has been reset';
$sucess = true;

foreach ($section as $value) {

    for ($i = 1; $i < 7; $i++) {

        $round = 'round';
        $destDir = $root . '/millenium/draw/' . $value;
        $round .= (string)$i;
        $destDir.=  $round;

        if(!(copy($filetocopy, $destDir .'/draw.htm')))
        {   $message = 'Unable to reset draw ' . $value . $round;
            $sucess = false;
            break;}}}

unlink($root . '/millenium/log/logFile.xml');

$logDir = $root . '/millenium/log/';
$xml = new DOMDocument('1.0', 'UTF-8');
$xml -> loadXML("<Log/>");
$xml -> save($logDir.'logFile.xml');

echo json_encode(array('Success' => $sucess, 'Message' => $message));
?>
