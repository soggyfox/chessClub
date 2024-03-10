<?php

require('mysql_connect.php');

    function setLiveBroadcastURL($url) {

        $dbc = dbConnect();

        $q = 'update livebroadcast set url = "' . $url . '" where id = 2;';
        $r = @mysqli_query ($dbc, $q);

        $success = false;

        if (mysqli_affected_rows($dbc) == 1) {

            $success = true;
            $url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['PHP_SELF']);
            $url = rtrim($url, '/\\');
            $url .= '/index.php';
            $message = $url;}

        else
            $message = 'URL not set';



        echo json_encode(array('Success' => $success, 'Message' => $message, 'sql' => $q));

    }
