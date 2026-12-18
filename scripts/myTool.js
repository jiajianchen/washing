var DEBUGFlAG = 0; //0是IP，1是软终端，2是DVB
//var URL_CHOOSE=["http://epg-portal.iptv.96311.tv:8080/fjiptv/","http://epg-portal.stv.96311.tv:8080/fjiptv/","http://zepg.fjgdwl.com:8080/coship/"];
//var EPG_BASE_URL=URL_CHOOSE[DEBUGFlAG];//跳转链接
//var URL_CHOOSE_SUBJECT=["http://epg-subject.iptv.96311.tv/","http://epg-subject.stv.96311.tv/","http://ztheme.fjgdwl.com/"];
//var SUBJECT_BASE_URL=URL_CHOOSE_SUBJECT[DEBUGFlAG];//跳转链接

var JS_URL=["","",""];
document.write("<script type='text/javascript' src='"+JS_URL[DEBUGFlAG]+"theme.js'></script>"); 
document.write("<script type='text/javascript' src='"+JS_URL[DEBUGFlAG]+"simple_player.js'></script>"); 

function changeURLParameter(url, param, paramVal) {//替换各类返回URL数值，如果没有param参数则自动添加
	var newAdditionalURL = "";
	var tempArray = url.split("?");
	var baseURL = tempArray[0];
	var additionalURL = tempArray[1];
	var temp = "";
	if(additionalURL) {
		tempArray = additionalURL.split("&");
		for(i = 0; i < tempArray.length; i++) {
			if(tempArray[i].split('=')[0] != param) {
				newAdditionalURL += temp + tempArray[i];
				temp = "&";
			}
		}
	}

	var rows_txt = temp + "" + param + "=" + paramVal;
	return baseURL + "?" + newAdditionalURL + rows_txt;
}
function getPxLen(str){
	var strLen = str.length;
	var totalByte = 0;
	for(var _index = 0; _index < strLen; _index++) {
		curCodeChar = str.charCodeAt(_index);
		if(curCodeChar >= 0xA0)
			totalByte = totalByte + 2;
		else
			totalByte = totalByte + 1;
	}
	var totalPx = parseFloat(totalByte * 7.7);
	return totalPx;
}
function getshowString(str, limitpxLen, isAddPoint, offSet) {
	var strBytesLen = 0;
	var showLen = 0;
	var strLen = str.length;
	var totalByte = 0;
	for(var _index = 0; _index < strLen; _index++) {
		curCodeChar = str.charCodeAt(_index);
		if(curCodeChar >= 0xA0)
			totalByte = totalByte + 2;
		else
			totalByte = totalByte + 1;
	}
	var totalPx = parseFloat(totalByte * 7.7);
	if(totalPx > limitpxLen) {
		if(isAddPoint)
			totalPx = limitpxLen - 8 * (3 + offSet);
		else
			totalPx = limitpxLen - offSet * 8;
		for(var _index = 0; _index < strLen; _index++) {
			curCodeChar = str.charCodeAt(_index);
			if(curCodeChar >= 0xA0) {
				strBytesLen = strBytesLen + 2;
				curtotalPx = parseFloat(strBytesLen * 7.7);
				if(curtotalPx <= totalPx)
					showLen++;
				else
					break;
			} else {
				strBytesLen = strBytesLen + 1;
				curtotalPx = parseFloat(strBytesLen * 7.7);
				if(curtotalPx <= totalPx)
					showLen++;
				else
					break;
			}
		}
	} else
		showLen = strLen;
	if(isAddPoint && showLen != strLen)
		return str.substr(0, showLen) + "...";
	else
		return str.substr(0, showLen);
}

function setMoveObjStyle(width, height, left, top) {
	$("focus").style.display = "block";
	$("focus").style.width = width + "px";
	$("focus").style.height = height + "px";
	$("focus").style.left = left + "px";
	$("focus").style.top = top + "px";
}