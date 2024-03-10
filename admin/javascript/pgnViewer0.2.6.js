
//CodePoint Comparison
var cde_WhiteKnight = '9816';
var cde_WhiteBishop = '9815';
var cde_BlackKnight = '9822';
var cde_BlackBishop = '9821';
var cde_WhiteRook = '9814';
var cde_BlackRook = '9820';
var cde_WhiteQueen = '9813';
var cde_BlackQueen = '9819';
var cde_WhiteKing = '9812';
var cde_BlackKing = '9818';
var cde_WhitePawn='9817';
var cde_BlackPawn='9823';
var cde_Check = '043';
var cde_Mate = '035';

/*var whiteQueenRook = '<a class="whitepieces" id="whitequeenrook" href="#">&#9814;</a>';
var whiteQueenKnight = '<a class="whitepieces" id="whitequeenknight" href="#">&#9816;</a>';
var whiteKingKnight = '<a class="whitepieces" id="whitekingknight" href="#">&#9816;</a>';
var whiteQueenBishop = '<a class="whitepieces" id="whitequeenbishop" href="#">&#9815;</a>';
var whiteKing = '<a class="whitepieces" id="whiteking" href="#">&#9812;</a>';
var whiteQueen = '<a class="whitepieces" id ="whitequeen" href="#">&#9813;</a>';
var whiteKingBishop = '<a class="whitepieces" id="whitekingbishop" href="#">&#9815;</a>';
var whiteKingRook = '<a class="whitepieces" id="whitekingrook" href="#">&#9814;</a>';*/

var whiteRook = '<a class="chesspieces" href="#">&#9814;</a>';
var whiteKnight = '<a class="chesspieces" href="#">&#9816;</a>';
var whiteBishop = '<a class="chesspieces" href="#">&#9815;</a>';
var whiteKing = '<a class="chesspieces" href="#">&#9812;</a>';
var whiteQueen = '<a class="chesspieces" href="#">&#9813;</a>';
var whitePawn = '<a class="chesspieces" href="#">&#9817;</a>';

var blackRook = '<a class="chesspieces" href="#">&#9820;</a>';
var blackKnight = '<a class="chesspieces" href="#">&#9822;</a>';
var blackBishop = '<a class="chesspieces" href="#">&#9821;</a>';
var blackKing = '<a class="chesspieces" href="#">&#9818;</a>';
var blackQueen = '<a class="chesspieces" href="#">&#9819;</a>';
var blackPawn = '<a class="chesspieces" href="#">&#9823;</a>';

var  white = true;
var black = false;
var positions = [];
var moves = [];
var intervalId;
var boardCoordinates = ["a1","b1","c1","d1","e1","f1","g1","h1",
                        "a2","b2","c2","d2","e2","f2","g2","h2",
                        "a3","b3","c3","d3","e3","f3","g3","h3",
                        "a4","b4","c4","d4","e4","f4","g4","h4",
                        "a5","b5","c5","d5","e5","f5","g5","h5",
                        "a6","b6","c6","d6","e6","f6","g6","h6",
                        "a7","b7","c7","d7","e7","f7","g7","h7",
                        "a8","b8","c8","d8","e8","f8","g8","h8"];

var squareColorMap =       ["black","white","black","white","black","white","black","white",
                        "white","black","white","black","white","black","white","black",
                        "black","white","black","white","black","white","black","white",
                        "white","black","white","black","white","black","white","black",
                        "black","white","black","white","black","white","black","white",
                        "white","black","white","black","white","black","white","black",
                        "black","white","black","white","black","white","black","white",
                        "white","black","white","black","white","black","white","black"];

function clearChessBoard()
{   var tableContents = "";
    for (i=8;i > 0;i--)
	{	tableContents+= '<tr><td id="a' + i + '"></td>'
		+ '<td id="b' + i + '"></td>'
		+ '<td id="c' + i + '"></td>'
		+ '<td id="d' + i + '"></td>'
		+ '<td id="e' + i + '"></td>'
		+ '<td id="f' + i + '"></td>'
		+ '<td id="g' + i + '"></td>'
		+ '<td id="h' + i + '"></td></tr>';
	}
    document.getElementById('chess_board').innerHTML = tableContents;
}
function createChessBoard()
{
	var tableContents = "";
    var whitePawns = '<tr><td id="a2">' + whitePawn + '</td>'
         + '<td id="b2">' + whitePawn + '</td>'
         + '<td id="c2">' + whitePawn + '</td>'
         + '<td id="d2">' + whitePawn + '</td>'
        +	'<td id="e2">' + whitePawn + '</td>'
        +	'<td id="f2">' + whitePawn + '</td>'
        +	'<td id="g2">' + whitePawn + '</td>'
        +	'<td id="h2">' + whitePawn + '</td></tr>';
   var whiteBackRank = '<tr><td id="a1">' + whiteRook + '</td>'
			+ '<td id="b1">' + whiteKnight + '</td>'
			+ '<td id="c1">' + whiteBishop + '</td>'
			+ '<td id="d1">' + whiteQueen + '</td>'
			+ '<td id="e1">' + whiteKing + '</td>'
			+ '<td id="f1">' + whiteBishop + '</td>'
			+ '<td id="g1">' + whiteKnight + '</td>'
			+ '<td id="h1">' + whiteRook + '</td></tr>';
    var blackPawns = '<tr><td id="a7">' + blackPawn + '</td>'
			+ '<td id="b7">' + blackPawn + '</td>'
			+ '<td id="c7">' + blackPawn + '</td>'
			+ '<td id="d7">' + blackPawn + '</td>'
			+ '<td id="e7">' + blackPawn + '</td>'
			+ '<td id="f7">' + blackPawn + '</td>'
			+ '<td id="g7">' + blackPawn + '</td>'
			+ '<td id="h7">' + blackPawn + '</td></tr>';
	var blackBackRank = '<tr><td id="a8">' + blackRook + '</td>'
			+ '<td id="b8">' + blackKnight + '</td>'
			+ '<td id="c8">' + blackBishop + '</td>'
			+ '<td id="d8">' + blackQueen + '</td>'
			+ '<td id="e8">' + blackKing + '</td>'
			+ '<td id="f8">' + blackBishop + '</td>'
			+ '<td id="g8">' + blackKnight + '</td>'
			+ '<td id="h8">' + blackRook + '</td></tr>';
    tableContents += blackBackRank;
    tableContents += blackPawns;
    for (i=6;i >= 3;i--)
	{	tableContents+= '<tr><td id="a' + i + '"></td>'
		+ '<td id="b' + i + '"></td>'
		+ '<td id="c' + i + '"></td>'
		+ '<td id="d' + i + '"></td>'
		+ '<td id="e' + i + '"></td>'
		+ '<td id="f' + i + '"></td>'
		+ '<td id="g' + i + '"></td>'
		+ '<td id="h' + i + '"></td></tr>';

	}
	tableContents += whitePawns;
    tableContents += whiteBackRank;
    positions.length = 0;
    positions.push(tableContents);

}
function loadGame()
{       var data = 'page=loadPGN';
        var pgn = $('#pgnround :selected').text();
        document.cookie = "filename=" + pgn + ".pgn";
        document.getElementById('start').disabled = true;
        document.getElementById('prev').disabled = true;
        document.getElementById('next').disabled = false;
        document.getElementById('last').disabled = false;
        document.getElementById('pause').disabled = true;
        document.getElementById('stop').disabled = true;
        document.getElementById('chess_board').innerHTML = positions[0];
        document.getElementById('currentmove').value = "0";
        document.getElementById('actualmove').value = "0";
        document.getElementById('move').value = "Moves";
        positions.length = 1;
        moves.length = 0;
        clearInterval(intervalId);
		data = data + '&pgn=' + pgn;
		request = $.ajax({
		url: "index.php",
		type: "POST",
        dataType: "json",
		data: data
		});
		request.done(function (response, textStatus, jqXHR){
            document.getElementById('gamedetailsevent').innerHTML = response.event;
            document.getElementById('gamedetailsdate').innerHTML = response.date;
            document.getElementById('gamedetailsround').innerHTML = response.round;
            document.getElementById('gamedetailswhite').innerHTML = response.white;
            document.getElementById('gamedetailsblack').innerHTML = response.black;
            document.getElementById('gamedetailsresult').innerHTML = response.result;
            Object.size = function(obj) {
            var size = 0, key;
            for (key in obj) {
                if (obj.hasOwnProperty(key)) size++;
            }
            return size;
        };
            var size = Object.size(response.moves);
            var output = "";
            var j = 1;
            for (i=1; i <= size; i++)
               {   var whitemove = "";
                   var blackmove = "";
                   moves.push(response.moves[i].white.move);
                   try{
                       moves.push(response.moves[i].black.move);
                        }
                   catch (error)
                   { break;  }     }
            for (i=0; i <= moves.length-1; i++)
                {   MovePiece(i);

                }
       });
		/*request.fail(function (jqXHR, textStatus, errorThrown){
            alert(errorThrown);
			console.error("The following error occurred: " + textStatus, errorThrown);
		});
		request.always(function (response) {

        }); */
        };
function MovePiece(moveNo)
{   var move;
    var piece;
    var whiteToMove;
    var destSquare = "";
    var sourceSquare = "";
    var sourceSquareNo;
    var destSquareNo;
    var squareColor = "";
    var sourceSquareColor = "";
    var capture=false;
    var duplicatePiece = false;
    var found = false;
    var files = ["a","b","c","d","e","f","g","h"];
    var destFile = "";
    var destRank = "";
    var srcFile = "";
    var srcRank = "";
    var promotion=false;
    var promotionPiece;
    var enpassant=false;

	function searchRank(piece)
    {   var a=files.indexOf(destFile);
        var b;
        var c=parseInt(destRank);
        var e;

        if (srcFile!="")
        {   b=files.indexOf(srcFile);
            e=a-b;
            if (e>0)
            {   a--;
                for (j=a;j>=0;j--)
                {   sourceSquare=files[j] + c.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}
            else
            {   a++;
                for (j=a;j<=files.length-1;j++)
                {   sourceSquare=files[j] + c.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}}
        else
        {   a++;
            for (j=a;j<=files.length-1;j++)
            {   sourceSquare=files[j] + c.toString();
                if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                {   found = true;
                    break;}
                else if (document.getElementById(sourceSquare).innerHTML != "")
                    break;
                else
                    continue;}

            if (!found)
            {   a=files.indexOf(destFile);
                a--;
                for (j=a;j>=0;j--)
                {   sourceSquare=files[j] + c.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}}}

    function searchFile(piece)
    {   var a = files.indexOf(destFile);
        var d;
        var c=parseInt(destRank);
        var e;

        if (srcRank!="")
        {   d = parseInt(srcRank);
            e=c-d;
            if (e>0)
            {   c--;
                for (j=c;j>=1;j--)
                {   sourceSquare=files[a]+j.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}
            else
            {   c++;
                for (j=c;j<=8;j++)
                {   sourceSquare=files[a]+j.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}}
        else
        {   if(piece!=cde_WhitePawn)
            {   c++;
                for (j=c;j<=8;j++)
                {   sourceSquare=files[a]+j.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}
            if (!found)
            {   c=parseInt(destRank);
                c--;
                for (j=c;j>=1;j--)
                {   sourceSquare=files[a]+j.toString();
                    if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                    {   found = true;
                        break;}
                    else if (document.getElementById(sourceSquare).innerHTML != "")
                        break;
                    else
                        continue;}}}}

    function specialTransverse(fileSpecified,a,b,c,d,x,y,piece)
    {   var e;
        var f;

        if (fileSpecified)
        {   e=a;
            f=b;}
        else
        {   e=c;
            f=d;}
        do
        {   if (x)
                a++;
            else
                a--;
            if (y && piece!=cde_WhitePawn)
                c++;
            else
                c--;
            if (fileSpecified)
                e=a;
            else
                e=c;
            if(a>7||a<0||c>8||c<1)
                break;
            sourceSquare = files[a] + c.toString();
            if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
            {   found = true;
                break;}
            else if (document.getElementById(sourceSquare).innerHTML != "")
                break;
            else if (a==7 || a==0)
                break;
            else
                continue;}
        while (e != f);}

    function normalTransverse(a,b,c,d,piece)
    {   while (a < (files.length-1) && c < 8)
        {   a++;
            c++;
            sourceSquare = files[a] + c.toString();
            if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
            {   found = true;
                break;}
            else if (document.getElementById(sourceSquare).innerHTML != "")
                break;
            else
                continue;}
         if (!found)
         {  a = files.indexOf(destFile);
            c = parseInt(destRank);
             while (a < (files.length-1) && c > 1)
            {   a++;
                c--;
                sourceSquare = files[a] + c.toString();
                if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                {   found = true;
                    break;}
                else if (document.getElementById(sourceSquare).innerHTML != "")
                    break;
                else
                    continue;}}
         if (!found)
         {   a = files.indexOf(destFile);
            c = parseInt(destRank);
             while (a > 0 && c < 8)
            {   a--;
                c++;
                sourceSquare = files[a] + c.toString();
                if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                {   found = true;
                    break;}
                else if (document.getElementById(sourceSquare).innerHTML != "")
                    break;
                else
                    continue;}}
         if (!found)
         {  a = files.indexOf(destFile);
            c = parseInt(destRank);
             while (a > 0 && c > 1)
            {   a--;
                c--;
                sourceSquare = files[a] + c.toString();
                if (document.getElementById(sourceSquare).textContent.codePointAt(0) == piece)
                {   found = true;
                    break;}
                else if (document.getElementById(sourceSquare).innerHTML != "")
                    break;
                else
                    continue;}}   }

    function searchDiagonal(piece)
    {   var a = files.indexOf(destFile);
        var b = files.indexOf(srcFile);
        var c = parseInt(destRank);
        var d = parseInt(srcRank);
        var e;

        if (a != b)
        {   e = a-b;
            if (e > 0)
            {   specialTransverse(true,a,b,c,d,false,true,piece);
                if (!found)
                    specialTransverse(true,a,b,c,d,false,false,piece);}
            else
            {   specialTransverse(true,a,b,c,d,true,true,piece);
                if (!found)
                    specialTransverse(true,a,b,c,d,true,false,piece);}}
         else if ( c != d)
         {   e = c-d;
            if (e > 0)
            {   specialTransverse(false,a,b,c,d,true,false,piece);
                if (!found)
                    specialTransverse(false,a,b,c,d,false,false,piece);}
            else
            {   specialTransverse(false,a,b,c,d,true,true,piece);
                if (!found)
                    specialTransverse(false,a,b,c,d,false,true,piece);}}
         else
            normalTransverse(a,b,c,d,piece)}


    function findKnight(knightId)
{   var potentialSquareNos = [];
    var potentialSquares= [];
    var i =0;
    var a;

    a = (destSquareNo + 16) - 1;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo + 16) + 1;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo - 16) - 1;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo - 16) + 1;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo - 2) + 8;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo - 2) - 8;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo + 2) + 8;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}
    a = (destSquareNo + 2) - 8;
    if (a < 63 && a > 0)
    {   potentialSquareNos[i] = a;
        i++;}

    for (i=0;i < potentialSquareNos.length;i++)
    {   var x = boardCoordinates[potentialSquareNos[i]];
        if (srcFile != "")
        {   if (x.substring(0,1) == srcFile)
                potentialSquares.push(x);}
        else if (srcRank != "")
        {   if (x.substring(1,2) == srcRank)
                potentialSquares.push(x);}
        else
        {   potentialSquares.push(x);}}

    for (i=0;i < potentialSquares.length; i++)
        {   var x = potentialSquares[i];
            if (document.getElementById(x).textContent.codePointAt(0) == knightId)
            {   sourceSquare = x;
                break;}
            else
                continue;}
    return sourceSquare;}

    function moveQueen()
    {   var queenId;

        if (whiteToMove)
            queenId = cde_WhiteQueen;
        else
            queenId = cde_BlackQueen;

        if (srcFile != "")
        {   if (srcFile == destSquare.substring(0,1))
                searchFile(queenId);
            if (!found)
            {   srcRank = destSquare.substring(1,2);
                searchDiagonal(queenId);}
            if (!found)
                searchRank(queenId);}
        else if (srcRank != "")
        {   if (srcRank == destSquare.substring(1,2))
                searchRank(queenId);
            if (!found)
            {   srcFile = destSquare.substring(0,1);
                searchDiagonal(queenId);}
            if (!found)
                searchFile(queenId);}
        else
        {   searchFile(queenId);
            if (!found)
                searchRank(queenId);
            if (!found)
            {   srcFile = destSquare.substring(0,1);
                srcRank = destSquare.substring(1,2);
                searchDiagonal(queenId);}}
    return sourceSquare;}

    function moveRook()
    {   var rookId;

        if (whiteToMove)
            rookId = cde_WhiteRook;
        else
            rookId = cde_BlackRook;

        if (srcFile != "")
        {   if (srcFile == destSquare.substring(0,1))
                searchFile(rookId);
            else
                searchRank(rookId);}
        else if (srcRank != "")
        {   if (srcRank == destSquare.substring(1,2))
                searchRank(rookId);
            else
                searchFile(rookId);}
        else
        {   searchFile(rookId);
            if (!found)
                searchRank(rookId);}
    return sourceSquare;}

    function moveKnight()
    {   var knightId;

        if (whiteToMove)
            knightId = cde_WhiteKnight;
        else
            knightId = cde_BlackKnight;
        sourceSquare = findKnight(knightId);
    return sourceSquare;}

    function moveKing()
    {   var kingId;

        if (whiteToMove)
            kingId = cde_WhiteKing;
        else
            kingId = cde_BlackKing;

        searchFile(kingId);
        if (!found)
            searchRank(kingId);
        if (!found)
        {   srcFile = destSquare.substring(0,1);
            srcRank = destSquare.substring(1,2);
            searchDiagonal(kingId);}
        return sourceSquare;}

    function moveBishop()
    {   var bishopId;

        if (whiteToMove)
            bishopId = cde_WhiteBishop;
        else
            bishopId = cde_BlackBishop;

        if (srcFile != "")
        {   srcRank = destSquare.substring(1,2);
            searchDiagonal(bishopId);}
        else if (srcRank != "")
        {   srcFile = destSquare.substring(0,1);
            searchDiagonal(bishopId);}
        else
        {   srcFile = destSquare.substring(0,1);
            srcRank = destSquare.substring(1,2);
            searchDiagonal(bishopId);}
    return sourceSquare;}

    function promotePawn(promotionPiece)
    {   if (whiteToMove)
        {   switch (promotionPiece)
            {   case "B":
                        document.getElementById(destSquare).innerHTML = whiteBishop;
                        break;
                case "N":
                        document.getElementById(destSquare).innerHTML = whiteKnight;
                        break;
                case "R":
                        document.getElementById(destSquare).innerHTML = whiteRook;
                        break;
                default:
                        document.getElementById(destSquare).innerHTML = whiteQueen;}}
        else
        {   switch (promotionPiece)
            {   case "B":
                        document.getElementById(destSquare).innerHTML = blackBishop;
                        break;
                case "N":
                        document.getElementById(destSquare).innerHTML = blackKnight;
                        break;
                case "R":
                        document.getElementById(destSquare).innerHTML = blackRook;
                        break;
                default:
                        document.getElementById(destSquare).innerHTML = blackQueen}}
        document.getElementById(sourceSquare).innerHTML = "";}

 function castle()
 {  if (move.length == 3)
    {   if (whiteToMove)
        {   document.getElementById("e1").innerHTML = "";
            document.getElementById("f1").innerHTML = whiteRook;
            document.getElementById("g1").innerHTML = whiteKing;
            document.getElementById("h1").innerHTML = "";}
        else
        {   document.getElementById("e8").innerHTML = "";
            document.getElementById("f8").innerHTML = blackRook;
            document.getElementById("g8").innerHTML = blackKing;
            document.getElementById("h8").innerHTML = "";}}
    else
    {   if (whiteToMove)
        {   document.getElementById("e1").innerHTML = "";
            document.getElementById("d1").innerHTML = whiteRook;
            document.getElementById("c1").innerHTML = whiteKing;
            document.getElementById("a1").innerHTML = "";}
        else
        {   document.getElementById("e8").innerHTML = "";
            document.getElementById("d8").innerHTML = blackRook;
            document.getElementById("c8").innerHTML = blackKing;
            document.getElementById("a8").innerHTML = "";}}}

 function parseMove(moveNo)
 {  var specialCharacter;
    var idx;

    if (moveNo == 0)
        whiteToMove = true;
    else if ((moveNo %2 ) == 0)
        whiteToMove = true;
    else
        whiteToMove = false;

    move = moves[moveNo];
    specialCharacter =  move.codePointAt(move.length-1);

    if (specialCharacter == cde_Check || specialCharacter == cde_Mate)
        move = move.substring(0,move.length-1);

    piece = move.substring(0,1);
    if (move.indexOf("x")!=-1)
        capture=true;
    if (move.indexOf("=")!=-1)
    {   promotion=true;
        idx=move.indexOf("=");
        promotionPiece=move.substring(idx+=1,idx+=2);}
    if (capture)
    {   switch (move.indexOf("x"))
        {   case 1:
                destSquare=move.substring(2,4);
                break;
            case 2:
                destSquare=move.substring(3,5);
                duplicatePiece=true;
                break;
            case 3:
                destSquare=move.substring(4,6);
                sourceSquare=move.substring(1,3);
                break;}

        if (document.getElementById(destSquare).innerHTML=="")
            enpassant=true;}
    else if (promotion)
        destSquare=move.substring(0,2);
    else if (move.length==4)
        {    duplicatePiece = true;
             destSquare = move.substring(2,4);}
    else if (move.length==5 && piece != "O")
        {    sourceSquare = move.substring(1,3);
             destSquare = move.substring(3,5);}
    else if (move.length==3)
        destSquare = move.substring(1,3);
    else if (move.length==2)
        destSquare = move.substring(0,2);

    destSquareNo=boardCoordinates.indexOf(destSquare);
    squareColor=squareColorMap[destSquareNo];
    destFile=destSquare.substring(0,1);
    destRank=destSquare.substring(1,2);
    if (duplicatePiece)
    {   var x=move.substring(1,2);
        if (parseInt(x))
            srcRank=x;
        else
            srcFile=x;}}

 function completeMove()
 {  document.getElementById(destSquare).innerHTML = document.getElementById(sourceSquare).innerHTML;
    document.getElementById(sourceSquare).innerHTML = "";}

 function movePawn()
 {  var pawnId;
    var rank;
    var enpassantSquare;

    if (whiteToMove)
        pawnId = cde_WhitePawn;
    else
        pawnId = cde_BlackPawn;

     if(capture)
    {   srcFile=move.substring(0,1);
        srcRank = destSquare.substring(1,2);
        searchDiagonal(pawnId);
        if(promotion)
            promotePawn(promotionPiece);
        else if (enpassant)
        {   completeMove();
            if(whiteToMove)
                rank=parseInt(destSquare.substring(1,2))-1;
            else
                rank=parseInt(destSquare.substring(1,2))+1;
            enpassantSquare=destFile+rank.toString();
            document.getElementById(enpassantSquare).innerHTML="";}
        else
            completeMove();}
    else
    {   searchFile(pawnId);
        if(promotion)
            promotePawn(promotionPiece);
        else
            completeMove();}}
/*--------------------------------------------------------------------------------------------------
 *                          Main Program
 *--------------------------------------------------------------------------------------------------*/
    var j;
    for (i=0;i<=moves.length-1;i++)
        {   j = i + 1;
            sourceSquare="";
            destSquare="";
            capture=false;
            duplicatePiece = false;
            found = false;
            destFile = "";
            destRank = "";
            srcFile = "";
            srcRank = "";
            promotion=false;
            enpassant=false;
            parseMove(i);
            if (sourceSquare == "")
            {   switch(piece)
                {   case "R":
                    sourceSquare=moveRook();
                    completeMove();
                    break;
                case "N":
                    sourceSquare=moveKnight();
                    completeMove();
                    break;
                case "B":
                     sourceSquare = moveBishop();
                     completeMove();
                     break;
                case "K":
                     sourceSquare=moveKing();
                     completeMove();
                    break;
                case "Q":
                     sourceSquare = moveQueen();
                     completeMove();
                    break;
                case "O":
                    castle();
                    break;
                default:
                    movePawn();}}
            else
            {   document.getElementById(destSquare).innerHTML = document.getElementById(sourceSquare).innerHTML;
                document.getElementById(sourceSquare).innerHTML = "";}
        positions.push(document.getElementById('chess_board').innerHTML);}
        document.getElementById('chess_board').innerHTML = positions[0];
    }
function startPosn()
{   document.getElementById('currentmove').value = "0";
    document.getElementById('actualmove').value = "0";
    document.getElementById('move').value = "Moves";
    document.getElementById('chess_board').innerHTML = positions[0];
    document.getElementById('prev').disabled = true;
    document.getElementById('next').disabled = false;
}
function nextMove(automatic)
{   var currentMove = document.getElementById('currentmove').value;
    var actualmove = document.getElementById('actualmove').value;
    var x;
    var nextMove = parseInt(currentMove) + 1;
    document.getElementById('chess_board').innerHTML = positions[nextMove];
    if (automatic)
        {   document.getElementById('start').disabled = true;
            document.getElementById('prev').disabled = true;
            document.getElementById('next').disabled = true;
            document.getElementById('last').disabled = true;
        }
    else
        {   document.getElementById('start').disabled = false;
            document.getElementById('prev').disabled = false;
        }
    if (nextMove == 1)
        {   actualmove=nextMove.toString();
            x=actualmove.toString() + ".";
        }
    else if ((nextMove %2 ) == 0)
        x=actualmove + "...";
    else
        {actualmove=(parseInt(actualmove) + 1).toString();
          x=actualmove + ".";
        }
    document.getElementById('move').value = x + moves[nextMove-1];
    document.getElementById('currentmove').value = nextMove.toString();
    document.getElementById('actualmove').value = actualmove;
    if (nextMove==moves.length)
        document.getElementById('next').disabled = true;
}
function prevMove()
{   var currentMove = document.getElementById('currentmove').value;
    var actualmove = document.getElementById('actualmove').value;
    var prevMove = parseInt(currentMove) - 1;
    var x;
    document.getElementById('chess_board').innerHTML = positions[prevMove];
   if (prevMove == 1)
        {   actualmove=prevMove.toString();
            x=actualmove.toString() + ".";
        }
    else if ((prevMove %2 ) == 0)
        {actualmove=(parseInt(actualmove) - 1).toString();
         x=actualmove + "...";
        }
    else
        {x=actualmove + ".";
        }
    document.getElementById('move').value = x + moves[prevMove-1];
    document.getElementById('currentmove').value = prevMove.toString();
    document.getElementById('actualmove').value = actualmove;
    if (prevMove == 1)
        document.getElementById('prev').disabled = true;
    document.getElementById('next').disabled = false;

}
function lastMove()
{   var currentMove;
    var actualmove = moves.length;
    var x;
    if ((actualmove %2 ) == 0)
        actualmove = moves.length / 2;
    else
        actualmove = ((moves.length - 1) / 2) + 1;
    document.getElementById('chess_board').innerHTML = positions[positions.length-1];
    document.getElementById('currentmove').value = (positions.length - 1).toString();
    currentMove = parseInt(document.getElementById('currentmove').value);
    if (currentMove == 1)
        {   x=actualmove.toString() + ".";
        }
    else if ((currentMove %2 ) == 0)
        x=actualmove + "...";
    else
        {x=actualmove + ".";
        }
    document.getElementById('move').value = x + moves[currentMove-1];
    document.getElementById('actualmove').value = actualmove.toString();
    document.getElementById('next').disabled = true;
    document.getElementById('prev').disabled = false;
    document.getElementById('start').disabled = false;
}
function playMove()
{   document.getElementById('pause').disabled = false;
    document.getElementById('stop').disabled = false;
    document.getElementById('next').disabled = true;
    document.getElementById('last').disabled = true;
   intervalId = setInterval(automaticPlay, 3000);
}
function automaticPlay()
    {       if (parseInt(document.getElementById('currentmove').value) != (positions.length - 1))
            {   nextMove(true);

            }
        else
            {    stopAutomaticPlay(intervalId);
                 document.getElementById('pause').disabled = true;
                 document.getElementById('stop').disabled = true;
                 document.getElementById('last').disabled = false;
                 lastMove();
            }
    }

function pausePlay()
{      stopAutomaticPlay(intervalId);
       document.getElementById('stop').disabled = true;
}
function stopPlay()
{       stopAutomaticPlay(intervalId);
        document.getElementById('start').disabled = false;
        document.getElementById('prev').disabled = false;
        document.getElementById('next').disabled = false;
        document.getElementById('last').disabled = false;
        document.getElementById('pause').disabled = true;
        document.getElementById('stop').disabled = true;
}
function stopAutomaticPlay(x)
{      clearInterval(x);
}
