$(function() {

    var files;

    $('a[data-toggle="tab"]').on('shown.bs.tab', function (e) {
        var target = $(e.target).attr("href");
        var hash = target.replace(/^.*#/, '');


        if (target === "#login") {
            $('#LoginModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#logout") {
            $('#LogoutModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#uploadentryform") {
            $('#entryFormToUpload').val('');
            $('#uploadEntryFormMessage').html("");

            $('#UploadEntryFormModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#uploadpaypal") {
            $('#paypalToUpload').val('');
            $('#paypalMessage').html("");
            $('#UploadPaypalModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#setLiveURL") {
            $('#urlTxt').val('');
            $('#SetURLMessage').html("");
            $('#setliveURLModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#uploadFinalStandings") {
            $('#resulstFileToUpload').val('');
            $('#finalStandingsMessage').html("");
            $('#UploadFinalStandingsModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else if (target === "#togglemenus") {
            $('#enableMenusModal').modal({backdrop: 'static', keyboard: false});
            return false;
        }
        else {
            ajaxConnect('index.php','get','page=' + hash,'html',this,false,true,false,target);
        }})

    //  Millenium tournament online payment with Paypal.

    $('body').on('click','#payOnline', function (e) {
        $('#paypalModal').modal();
        return false;})

    //  Millenium tournament download entry form.

    $('body').on('click','#downloadEntryForm', function (e) {
        javascript:location.href = "millenium/pdf/EntryForm.pdf";})

    /*  Millenium tournament display results based on year selected.
        Section defaults to Senior or equivalent.
        When user selects 'Year' from dropdown the change event for
        that control is triggered. That event displays the sections
        relevant to that year and sets the default section. It hen
        triggers the click event for the radio button.*/

    $('body').on('change', '#milleniumyear',function (e) {
        var year = $('#milleniumyear :selected').text();
        var sectionId = filterSectionOnYear(parseInt(year));
        $(sectionId).click();})

    //  Millenium tournament display results based on section selected.

    $('body').on('click', 'input[name="section"]',function (e) {
        var data = new Object();
        var target = '#milleniumresultsdisplay';
        var hash = target.replace(/^.*#/, '');

        data.page = hash;
        data.year = $('#milleniumyear :selected').text();
        data.section = this.value;

        display(target, data, false, true, false);})

    /*  Once the user selects the section from the dropdown the
        click event of the 'round' radio button is triggered. */

    $('body').on('change', '#tournamentsection',function (e) {
        $('input[name=milleniumdraw]:checked').click();})

    $('body').on('click', 'input[name="milleniumdraw"]',function (e) {
        var data = new Object();
        var target = '#milleniumdrawdisplay';
        var hash = target.replace(/^.*#/, '');

        data.page = hash;
        data.section = $('#tournamentsection :selected').text();
        data.round = this.value;

        display(target, data, false, true, false); })

    // Login
    $('body').on('submit', '#loginForm', function (e) {

        var formElement = document.getElementById('loginForm');
        var data = new FormData(formElement);
        var target = '#loginError';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php','post', data, 'json', this, false, false, false, target);

    })

    // Upload Draw

    $('body').on('change', '#drawToUpload', function (e) {
        files = e.target.files;})

    $('body').on('click', '#ResetDraw', function (e) {
        var target = '#ResetDraw';
        var formElement = document.getElementById('UploadDrawForm');
        var data = new FormData(formElement);
        data.set('resettrue', '1');

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php','post', data, 'json', this, false, false, false, target);
    })

    $('body').on('submit', '#UploadDrawForm', function (e) {
        var formElement = document.getElementById('UploadDrawForm');
        var data = new FormData(formElement);
        var target = '#UploadDrawForm';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php?files','post', data, 'json', this, false, false, false, target);
     })

    // Upload EntryForm

    $('body').on('change', '#entryFormToUpload', function (e) {
        files = e.target.files ;})

    $('body').on('submit', '#uploadEntryForm', function (e) {

        var formElement = document.getElementById('uploadEntryForm');
        var data = new FormData(formElement);
        var target = '#uploadEntryFormMessage';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php?files','post', data, 'json', this, false, false, false, target);
     })

    // Upload Paypal

     $('body').on('change', '#paypalToUpload', function (e) {
        files = e.target.files ;

    })

    $('body').on('submit', '#uploadPaypal', function (e) {
        var formElement = document.getElementById('uploadPaypal');
        var data = new FormData(formElement);
        var target = '#paypalMessage';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php?files','post', data, 'json', this, false, false, false, target);
     })

    // Set Live Broadcast URL

    $('body').on('submit', '#setliveURLForm', function (e) {
        var formElement = document.getElementById('setliveURLForm');
        var data = new FormData(formElement);
        var target = '#SetURLMessage';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php','post', data, 'json', this, false, false, false, target);
     })

    // upload Final Standings

    $('body').on('change', '#resulstFileToUpload', function (e) {
        files = e.target.files ;

    })

    $('body').on('submit', '#uploaFinalStandings', function (e) {
        var formElement = document.getElementById('uploaFinalStandings');
        var data = new FormData(formElement);
        var target = '#finalStandingsMessage';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php?files','post', data, 'json', this, false, false, false, target);
     })

     // Toggle Menu
    $('body').on('submit', '#enableMenusForm', function (e) {
        var formElement = document.getElementById('enableMenusForm');
        var data = new FormData(formElement);
        var target = '#enableMenuslMessage';

        e.stopPropagation();
        e.preventDefault();

        ajaxConnect('index.php','post', data, 'json', this, false, false, false, target);
     })



 })

function display(target, data, cache, processData, contentType) {
    $(target).html("");
    $(target).hide();

    ajaxConnect('index.php', 'get', data, 'html', this, cache, processData, contentType, target);

    return false;
}
function ajaxConnect(url, type, data, dataType, context, cache, processData, contentType, target)
{   var options = new Object();

    options.type = type;
    options.url = url;
    options.data = data;
    options.dataType = dataType;
    options.context = context;
    options.cache = cache;

    if(typeof(processData) === "boolean")

        options.processData = processData;

    if(typeof(contentType) === "boolean")

        options.contentType = contentType;

    options.success = function(response,status,xhr) {

        switch (target) {

            case '#UploadDrawForm':
                if (response.Error)
                    alert (response.Message);
                else
                    ajaxConnect('index.php', 'get', 'page=logFile', 'xml', this, false, true, false, 'DisplayLogFile');

                break;

            case '#ResetDraw':
                if (response.Success) {
                    ajaxConnect('index.php', 'get', 'page=logFile', 'xml', this, false, true, false, 'DisplayLogFile');
                     }
                else
                    alert (response.Message);

                break;

            case 'DisplayLogFile':
                createLogFile(response);
                break;

            case '#loginError':

                if (response.Success) {
                    window.location.replace(response.Message);}
                else
                    $(target).html(response.Message);
                break;

            case '#uploadEntryFormMessage':
                $(target).html(response.Message);
                break;

            case '#paypalMessage':
                $(target).html(response.Message);
                break;

            case '#SetURLMessage':
                if (response.Success) {
                    window.location.replace(response.Message);}
                else
                    $(target).html(response.Message);
                break;

            case '#finalStandingsMessage':
                $(target).html(response.Message);
                break;

            case '#enableMenuslMessage':
                if (response.Success) {
                    window.location.replace(response.Message);}
                else
                    $(target).html(response.Message);
                break;

            default:
                $(target).html(response);
                $(target).fadeIn('slow');
                break;}}

    options.error = function (xhr,status,error) {

        if(error=='Not Found'){

            alert(error);}

        else
            alert(error);}

    options.complete = function(xhr,status) {

        switch (target) {
            // Called here so as to gave Upload draw page time to load.
            case '#uploaddraw':
                ajaxConnect('index.php', 'get', 'page=logFile', 'xml', this, false, true, false, 'DisplayLogFile');
                break; }
    }

    $.ajax(options);

    return false;
}

function filterSectionOnYear(Year) {

    var sectionId;

    if (Year > 2011)

    {	$("#section1").css("display", "block");
		$("#section2").css("display", "none");
		$("#section3").css("display", "none");
        $("#section4").css("display", "none");

		sectionId = '#seniorsection';
	}

	else if (Year < 2012 &&  Year > 2003)

    {	$("#section1").css("display", "none");
		$("#section2").css("display", "block");
		$("#section3").css("display", "none");
        $("#section4").css("display", "none");

		sectionId = '#majorsection';
	}

	else if (Year == 2003)

    {	$("#section1").css("display", "none");
		$("#section2").css("display", "none");
		$("#section3").css("display", "block");
        $("#section4").css("display", "none");

		sectionId = '#open';
	}

	else if (Year < 2003)

    {	$("#section1").css("display", "none");
		$("#section2").css("display", "none");
		$("#section3").css("display", "none");
        $("#section4").css("display", "block");

		sectionId = '#open1';
	}

    return sectionId;
}

function createLogFile(xml) {

    var xmlDoc = xml;
    var table = "";
    var x = xmlDoc.getElementsByTagName("Entry");

    for (i=0; i < x.length; i++) {

        var date =  x[i].getElementsByTagName("Date")[0].childNodes[0].nodeValue;
        var section =  x[i].getElementsByTagName("Section")[0].childNodes[0].nodeValue;
        var round =  x[i].getElementsByTagName("Round")[0].childNodes[0].nodeValue;
        var filename =  x[i].getElementsByTagName("Filename")[0].childNodes[0].nodeValue;

        table += "<tr><td>" + date + "</td><td>" + section + "</td><td>" + round + "</td><td>" + filename + "</td></tr>";
    }

    document.getElementById('uploadLogDetails').innerHTML = table;

    displayTable(table, true, '40vh', true, false, false, false);


}

function displayTable(tableValues, retrieve, scrollY, scrollCollapse, paging, searching, info)
{
    $('#LogFile').DataTable( {
        retrieve: retrieve,
        scrollY:        scrollY,
        scrollCollapse: scrollCollapse,
        paging:         paging,
        "searching": searching,
        "info": info} );
}

