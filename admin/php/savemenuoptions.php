<?php
    require('mysql_connect.php');

    $dbc = dbConnect();

    $details = 0;
    $draw = 0;
    $liveBroadcast = 0;
    $success = false;
    $message = '';

    if( isset($_POST['details']) )
        $details = 1;

    if( isset($_POST['draw']) )
        $draw = 1;

    if( isset($_POST['liveBroadcast']) )
        $liveBroadcast = 1;

    $q = "update activemenu
            set details = '$details',
                draw = '$draw',
                liveBroadcast = '$liveBroadcast'
            where menu_id = 1;";

    $r = @mysqli_query ($dbc, $q);

    if (mysqli_affected_rows($dbc) == 1) {
        $success = true;
        $url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['PHP_SELF']);
        $url = rtrim($url, '/\\');
        $url .= '/index.php';
        $message = $url;}

    else {
        $success = false;
        $message = "Menu options not updated";
    }

    echo json_encode(array('Success' => $success, 'Message' => $message, 'Rows' => mysqli_affected_rows($dbc)));


?>
