<?php

DEFINE ('DB_USER', 'mg2pij4h_root');
DEFINE ('DB_PASSWORD', 'ftyRs64@ju8');
DEFINE ('DB_HOST', 'localhost');
DEFINE ('DB_NAME', 'mg2pij4h_test_MalahideChessClub');

function dbConnect() {

    $dbc = @mysqli_connect (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME) OR die ('Could not connect to MySql: ' . mysqli_connect_error());
    mysqli_set_charset($dbc, 'utf8');

    return $dbc;

}


