<?php
    require('mysql_connect.php');

    function createLiveBroadcast() {

        $html = '';
        $dbc = dbConnect();

        $q = "SELECT * FROM livebroadcast;";
        $r = @mysqli_query ($dbc, $q);


        if (mysqli_affected_rows($dbc) == 1) {

            while($row = mysqli_fetch_array($r)){
                $html .= '<div class="row"><div class="col-sm-12"><h1>Click on link below to view live broadcast</h1><a href="';
                $html .= $row['url'];
                $html .= '" target="_blank">Live Games</a></div></div>';
            }

            $htmlFile = fopen($root . "millenium/live/games.html", "w") or die("Unable to open file!");
            fwrite($htmlFile, $html);
            fclose($htmlFile);
        }
    }

    function determineMilleniumMenuStatus($modal) {

        $html = '';
        $dbc = dbConnect();

        $q = "select * from activemenu";
        $r = @mysqli_query ($dbc, $q);


        if (mysqli_affected_rows($dbc) == 1) {

            while($row = mysqli_fetch_array($r)){

                if ($modal) {
                     if ($row['details'])
                        $html .= '<input type="checkbox" class="check-margin10" id="chkDetails" name="details" value="details" checked>';
                    else
                        $html .= '<input type="checkbox" class="check-margin10" id="chkDetails" name="details" value="details">';

                    $html .= '<label for="chkDetails">Millenium Details</label><br>';

                    $html .= ' <input type="checkbox" class="check-margin10" id="chkEntryForm" name="entryform" value="entryform" disabled>                 <label for="chkEntryForm">Entry Form</label><br>
                            <input type="checkbox" class="check-margin10" id="chkPaypal" name="paypal" value="paypal" disabled>
                            <label for="chkPaypal">Paypal</label><br>';

                   if ($row['draw'])
                        $html .= '<input type="checkbox" class="check-margin10" id="chkDraw" name="draw" value="draw" checked>';
                   else
                        $html .= '<input type="checkbox" class="check-margin10" id="chkDraw" name="draw" value="draw">';

                   $html .= '<label for="chkDraw">Millenium Draw</label><br>';

                   if ($row['liveBroadcast'])
                        $html .= '<input type="checkbox" class="check-margin10" id="chkLiveBroadcast" name="liveBroadcast" value="liveBroadcast" checked>';
                   else
                        $html .= '<input type="checkbox" class="check-margin10" id="chkLiveBroadcast" name="liveBroadcast" value="liveBroadcast">';


                   $html .= '<label for="chkLiveBroadcast">Live Broadcast</label><br>';


                }


                else {
                    if ($row['details'])
                        $html .= ' <li><a href="#milleniumdetails" tabindex="-1" data-toggle="tab">Details</a></li>';

                    if ($row['draw'])
                        $html .= '<li><a href="#milleniumdraw" tabindex="-1" data-toggle="tab">Draw</a></li>';

                    if ($row['liveBroadcast'])
                        $html .= '<li><a href="#livebroadcast" tabindex="-1" data-toggle="tab">Live Broadcast</a></li>';

                    $html .= '<li><a href="#milleniumresults" tabindex="-1" data-toggle="tab">Results</a></li>';
                    /*$html .= '<li ><a href="#replaygames" tabindex="-1" data-toggle="tab">Replay Games</a></li>';*/
                }


            }}

        mysqli_close($dbc);


        return $html;
    }

    function createMilleniumMenu($html) {
        $root = dirname(dirname(__FILE__));


        $htmlFile = fopen($root . "/milleniummenu.html", "w") or die("Unable to open file!");
        fwrite($htmlFile, $html);
        fclose($htmlFile);}

    function createAdminFile($authenticated) {
        $root = dirname(dirname(__FILE__));

        if ($authenticated)
            $html = '<li class="dropdown"><a href="#" id="admin" class="dropdown-toggle menu" data-toggle="dropdown">Admin<b class="caret"></b></a> <ul class="dropdown-menu" role="menu" aria-labelledby="millenium">
                                <li class="disabled"><a href="#" tabindex="-1" data-toggle="tab">Upload Millenium Details</a></li>
                                <li><a href="#uploadentryform" tabindex="-1" data-toggle="tab">Upload Entry Form</a></li>
                                <li><a href="#uploadpaypal" tabindex="-1" data-toggle="tab">Upload Paypal</a></li>
                                <li><a href="#uploaddraw" tabindex="-1" data-toggle="tab">Upload Draw</a></li>
                                <li><a href="#setLiveURL" tabindex="-1" data-toggle="tab">Set Live Broadcast URL</a></li>
                                <li class="disabled"><a href="#" tabindex="-1" data-toggle="tab">Save Live Game</a></li>
                                <li><a href="#uploadFinalStandings" tabindex="-1" data-toggle="tab">Upload Final Standings</a></li>
                                <li><a href="#togglemenus" tabindex="-1" data-toggle="tab">Activate/Deactivate Menus</a></li>
                                <li><a href="#logout" tabindex="-1" data-toggle="tab">Logout</a></li></ul> </li>';

        else
            $html = '<li role="presentation"><a class="menu" href="#login" aria-controls="home" role="tab" data-toggle="tab">Login</a></li>';

        $htmlFile = fopen($root . "/adminmenu.html", "w") or die("Unable to open file!");
        fwrite($htmlFile, $html);
        fclose($htmlFile);
    }

    function createModalFile($authenticated, $checkedHtml) {
        $root = dirname(dirname(__FILE__));

        if ($authenticated) {

            // Logout Modal }

            $html = '<div style="display:none" class="modal fade" id="LogoutModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-sm">
            <div class="modal-content" id="logioutcontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Admin Logout</h3><br>
                    <p>Please confirm Logout.</p>
                </div>
                <div class="modal-body">
                    <form role="form" id="logoutnForm" action="" method="post" enctype="multipart/form-data">
                      <div class="form-group">
                            <button type="submit" id="btnLogout" class="btn-primary">Logout</button>

                        </div>
                        <input type="text" name="page" value="logout" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';

        // Upload Entry form Modal

        $html .= '<div style="display:none" class="modal fade" id="UploadEntryFormModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-mm">
            <div class="modal-content" id="uploadentryformcontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Upload Entry Form</h3><br>
                </div>
                <div class="modal-body">
                    <form role="form" id="uploadEntryForm" action="" method="post" enctype="multipart/form-data">
                        <div class="form-group"><input type="file" name="fileToUpload" id="entryFormToUpload" required>
                        </div>

                        <div class="form-group">
                            <button type="submit" id="btnUploadEntryFrom" class="btn-primary">Upload</button>
                        </div>
                        <div id="uploadEntryFormMessage"></div>
                        <input type="text" name="page" value="uploadEntryForm" style="visibility: hidden;">

                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>

                </div>

                </div>
                </div></div>';


        // Enable/Disable menus Modal -->


        $html .= '<div style="display:none" class="modal fade" id="enableMenusModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-sm">
            <div class="modal-content" id="enableMenuscontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Activate Menus</h3><br>
                </div>
                <div class="modal-body">
                    <form role="form" id="enableMenusForm" action="" method="post" enctype="multipart/form-data">
                        <div class="form-group">';
              $html .= $checkedHtml;
              $html .= '</div><div class="form-group">
                            <button type="submit" id="btnenableMenus" class="btn-primary">Save</button>

                        </div>
                        <div id="enableMenuslMessage"></div>
                        <input type="text" name="page" value="enableMenus" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';

                 // Upload Paypal Modal

        $html .= '<div style="display:none" class="modal fade" id="UploadPaypalModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-mm">
            <div class="modal-content" id="paypalcontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Upload Paypal</h3><br>
                </div>
                <div class="modal-body">
                    <form role="form" id="uploadPaypal" action="" method="post" enctype="multipart/form-data">
                        <div class="form-group"><input type="file" name="fileToUpload" id="paypalToUpload" required>
                        </div>

                        <div class="form-group">
                            <button type="submit" id="btnPaypalUload" class="btn-primary">Upload</button>

                        </div>
                        <div id="paypalMessage"></div>
                        <input type="text" name="page" value="uploadPaypal" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';

            // Set Live Broadcast URL

            $html .= '<!-- Set Live Broadcast URL Modal -->
        <div style="display:none" class="modal fade" id="setliveURLModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-mm">
            <div class="modal-content" id="setliveURL">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Set Live Broadcast URL</h3>
                </div>
                <div class="modal-body">
                    <form role="form" id="setliveURLForm" action="" method="post" enctype="multipart/form-data">
                      <div class="form-group">
                        <input type="text" id= "urlTxt" class="form-control" name="url" required="required" placeholder="URL" /><br>
                        </div>
                        <div class="form-group">
                            <button type="submit" id="btnSetURL" class="btn-primary">Set URL</button>
                        </div>
                        <div id="SetURLMessage"></div>
                        <input type="text" name="page" value="setLiveBroadcastURL" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';

            // Upload Final Standings
        $html .= '<div style="display:none" class="modal fade" id="UploadFinalStandingsModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-mm">
            <div class="modal-content" id="resultcontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Upload Final Standings</h3><br>
                </div>
                <div class="modal-body">
                    <form role="form" id="uploaFinalStandings" action="" method="post" enctype="multipart/form-data">
                        <div class="form-group">
                            <label for="milleniumyear" class="label label-info">Year</label>
                                <select id="milleniumyear" class="form-control" name="year">
                                    <option value="2018">2018</option>
                                    <option value="2017">2017</option>
                                    </select>
                        </div>
                        <div class="form-group">
                        <label for="uploadsection" class="label label-info">Section</label>
                        <select id="uploadsection" class="form-control" name="section">
                            <option value="senior">senior</option>
                            <option value="intermediate">intermediate</option>
                            <option value="junior">junior</option>
                        </select>
                    </div>
                        <div class="form-group"><input type="file" name="fileToUpload" id="resulstFileToUpload" required>
                        </div>

                        <div class="form-group">
                            <button type="submit" id="btnUploadFinalStandings" class="btn-primary">Upload</button>

                        </div>
                        <div id="finalStandingsMessage"></div>
                        <input type="text" name="page" value="uploadResults" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';}
        else
            $html = '<!-- Login Modal -->
        <div style="display:none" class="modal fade" id="LoginModal" tabindex="-1" role="dialog" aria-labelledby="helpModalLabel" aria-hidden="true">
           <div class="modal-dialog modal-sm">
            <div class="modal-content" id="logincontent">
                <div class="modal-header">
                    <button type="button" class="close" data-dismiss="modal"><span aria-hidden="true">&times;</span>
                        <span class="sr-only">Close</span></button>
                    <h3 class="modal-title" id="myModalLabel">Admin Login</h3>
                </div>
                <div class="modal-body">
                    <form role="form" id="loginForm" action="" method="post" enctype="multipart/form-data">
                      <div class="form-group">
                        <input type="email" class="form-control" name="user" required="required" placeholder="Email" /><br>
                        <input type="password" class="form-control" name="password" required="required" placeholder="Password" />
                        </div>
                        <div class="form-group">
                            <button type="submit" id="loginUser" class="btn-primary">Login</button>
                            <!--<button type="button" class="btn-primary">SignUp</button>-->
                        </div>
                        <div id="loginError"></div>
                        <input type="text" name="page" value="login" style="visibility: hidden;">
                    </form>
                 </div>
                <div class="modal-footer">
                    <button type="button"class="btn btn-default" data-dismiss="modal">Close</button>
                </div>

                </div>
                </div></div>';


        $htmlFile = fopen($root . "/modal.html", "w") or die("Unable to open file!");
        fwrite($htmlFile, $html);
        fclose($htmlFile);

    }
