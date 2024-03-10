<?php
function initialize() {

    $root = dirname(__FILE__);
    require 'php/createmenu.php';
    $html = determineMilleniumMenuStatus(false);

    createMilleniumMenu($html);
    createLiveBroadcast();

    session_start();

    if (isset($_SESSION['user'])) {
        $htmlchecked = determineMilleniumMenuStatus(true);
        createAdminFile(true);
        createModalFile(true, $htmlchecked); }
    else {
        createAdminFile(false);
        createModalFile(false, ''); }

    $path = $root . '/mainpage.html';
    require $path;
}

function parse_path() {
    $path = array();
	$request_path = explode('?', $_SERVER['REQUEST_URI']);
    $path['base'] = rtrim(dirname($_SERVER['SCRIPT_NAME']), '\/');
    $path['call_utf8'] = substr(urldecode($request_path[0]), strlen($path['base']) + 1);

    if ( $path['call_utf8'] != "index.php")
{       $_SERVER['REQUEST_URI'] = "";
		$_SERVER["ORIG_PATH_TRANSLATED"] = "/var/www/html/index.php";
		$_SERVER["ORIG_PATH_INFO"] = "/index.php";
		$_SERVER["PATH_TRANSLATED"] = "";
		$_SERVER["PATH_INFO"] = "";
		$_SERVER["REDIRECT_URL"] = "/index.php";
		$_SERVER["PHP_SELF"] = "/index.php";
		$page = $_SERVER['PHP_SELF'];
		$sec = "0.1";
		header("Refresh: $sec; url=$page");
	}
	else if(empty($_REQUEST))
		initialize();

	else if ($_SERVER['REQUEST_METHOD'] == "GET")
	{
        if (isset($_GET['page'])) {
            switch($_GET['page'])
            {
                case 'home' :
                    $page = 'home/content.html';
                    break;

                case 'milleniumdetails' :
                    $page = 'millenium/details.html';
                    break;

                case 'milleniumresults' :
                    $page = 'millenium/resultssections.html';
                    break;

                case 'milleniumresultsdisplay' :
                    $year = $_GET['year'];
                    $section = $_GET['section'];
                    $page = 'millenium/results/'. $year . '/' . $section . '/result.html';
                    break;

                case 'milleniumdraw' :
                    $page = 'millenium/draw.html';
                    break;

                case 'milleniumdrawdisplay' :
                    $section = $_GET['section'];
                    $round = $_GET['round'];
                    $page = 'millenium/draw/'. $section . '/' . $round . '/draw.htm';
                    break;

                case 'replaygames':
                    $page = 'millenium/replaygames.html';
                    break;

                case 'uploaddraw' :
                    $page = 'admin/uploaddraw.html';
                    break;

                case 'logFile' :
                    $page = 'millenium/log/logFile.xml';
                    break;

                case 'livebroadcast':
                    $page = 'millenium/live/games.html';
                    break;

            }

            require $page; }
        else {
            initialize();
        }

	}
    else if ($_SERVER['REQUEST_METHOD'] == "POST") {

         switch($_POST['page']) {

            case 'uploaddraw':
                if ($_POST['resettrue'] == "0") {
                    require 'php/uploadFiles.php';
                    uploadFile('Draw');
                }

                else {
                    $page = 'php/resetdraw.php';
                    require $page;}

                break;

            case 'uploadResults' :
                    require 'php/uploadFiles.php';
                    uploadFile('FinalStandings');
                    break;

            case 'login':

                $page = 'php/login.php';
                require $page;
                $dbc = dbConnect();
                validateUser($dbc, $_POST['user'], $_POST['password']);
                break;

            case 'logout' :
                require 'php/logout.php';
                if (logout())
                    redirect_user();
                break;

            case 'ResetResults' :
                require 'php/resetdraw.php';
                break;

            case 'uploadEntryForm' :
                require 'php/uploadFiles.php';
                uploadFile('EntryForm');
                break;

             case 'uploadPaypal':
                require 'php/uploadFiles.php';
                uploadFile('Paypal');
                break;

             case 'setLiveBroadcastURL':
                require 'php/setLiveURL.php';
                setLiveBroadcastURL($_POST['url']);
                break;

             case 'enableMenus':
                 require 'php/savemenuoptions.php';
                 break;

              case 'loadPGN':
                $code = 'php/PgnParser.class.php';
                require $code;

                $pgnFile = $_POST['pgn'];
                $parser = new PgnParser('pgn/' . $pgnFile . '.pgn');
                header('Content-type:application/json;charset=utf-8');
                echo ($parser->getGameDetailsAsJson(0));
                break;
        }
     }

}
if (isset($_SERVER['REQUEST_URI'])) {
    $path_info = parse_path();}

?>

