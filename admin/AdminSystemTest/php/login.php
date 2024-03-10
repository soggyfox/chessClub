<?php

$root = dirname(dirname(dirname(__FILE__)));

//require($root . '/mysqli_connect.php');
require('mysql_connect.php');
require ('login_functions.inc.php');

function validateUser($dbc, $user, $password) {

    if (check_login ($dbc, $user, $password)) {
        session_start();
        $_SESSION['user'] = $user;
        $sucess = true;
        $url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['PHP_SELF']);
        $url = rtrim($url, '/\\');
        $url .= '/index.php';
        $message = $url;
        //redirect_user();
    }
    else {
        $sucess =false;
        $message = 'Unable to login. Please check your login credentials and try again.';

    }
    echo json_encode(array('Success' => $sucess, 'Message' => $message));
}



