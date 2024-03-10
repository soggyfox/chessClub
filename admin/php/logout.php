<?php
require ('login_functions.inc.php');

function logout() {
    session_start();
    $_SESSION = array();
    session_destroy();
    setcookie ('PHPSESSID', '', time()-3600, '/', '', 0, 0);

    return true;
}
