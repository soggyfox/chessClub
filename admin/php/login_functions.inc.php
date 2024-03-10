<?php # Script 12.2 - login_functions.inc.php

function redirect_user ($page = 'index.php') {

    ob_start();
    $url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['PHP_SELF']);
	$url = rtrim($url, '/\\');
	$url .= '/' . $page;
	header("Location: $url");
    ob_end_flush();
	exit();
}
function check_login($dbc, $user , $password) {

	$e = mysqli_real_escape_string($dbc, trim($user));
	$p = mysqli_real_escape_string($dbc, trim($password));

	$q = "SELECT email, pass FROM users WHERE email = '$user' AND pass = SHA1('$password')";
    $r = @mysqli_query ($dbc, $q);


    if (mysqli_num_rows($r) == 1) {
        $loggedin = true;
    } else {
        $loggedin = false;
    }

    mysqli_close($dbc);
    return $loggedin;
}
