var stbid = get_stbid(); //CA卡号
var page_url = window.location.protocol + "//" + window.location.host + window.location.pathname + window.location.search; //当前页面地址
var return_url = getUrlParam(window.location.search, "return_url"); //本页面返回的地址
var iPanelBox = check_iPanelBox(); // 是否是iPanel盒子
var androidBox = check_AndroidBox(); // 是否是智能盒子
var Event = {
	mapping: function(__event) {
		var keycode = __event.which || __event.keyCode;
		var code = "";
		var name = "";
		var args = {};
		if(keycode < 58 && keycode > 47) {
			args = {
				modifiers: __event.modifiers,
				value: (keycode - 48),
				type: 0,
				isGlobal: false
			};
			code = "KEY_NUMERIC"
		} else {
			var args = {
				modifiers: __event.modifiers,
				value: keycode,
				type: 0,
				isGlobal: false
			};
			switch(keycode) {
				case 1:
				case 38:
				case 269:
					code = "KEY_UP";
					break;
				case 2:
				case 40:
				case 270:
					code = "KEY_DOWN";
					break;
				case 3:
				case 37:
				case 271:
					code = "KEY_LEFT";
					break;
				case 4:
				case 39:
				case 272:
					code = "KEY_RIGHT";
					break;
				case 13:
				case 273:
					code = "KEY_SELECT";
					break;
				case 339:
					code = "KEY_EXIT";
					args.type = 1;
					break;
				case 258:
					code = "KEY_STANDBY";
					args.type = 1;
					break;
				case 571:
				case 700:
					code = "KEY_SWITCH";
					args.type = 1;
					break;
				case 340:
				case 8:
				case 283:
				case 341:
					code = "KEY_BACK";
					break;
				case 372:
				case 290:
				case 33:
				case 66:
				case 301:
					code = "KEY_PAGE_UP";
					break;
				case 373:
				case 34:
				case 70:
				case 291:
				case 302:
					code = "KEY_PAGE_DOWN";
					break;
				case 512:
					code = "KEY_HOMEPAGE";
					break;
				case 294:
				case 513:
					code = "KEY_MENU";
					args.type = 1;
					break;
				case 514:
					code = "KEY_EPG";
					args.type = 1;
					break;
				case 515:
					code = "KEY_HELP";
					break;
				case 517:
					code = "KEY_VOD";
					args.type = 1;
					break;
				case 518:
					code = "KEY_NVOD";
					args.type = 1;
					break;
				case 519:
					code = "KEY_SET";
					args.type = 1;
					break;
				case 771:
					code = "KEY_F4";
					break;
				case 773:
					code = "KEY_F6";
					args.type = 1;
					break;
				case 774:
					code = "KEY_F7";
					args.type = 1;
					break;
				case 573:
					code = "KEY_PROGRAM";
					break;
				case 770:
					code = "KEY_F3";
					break;
				case 515:
					code = "KEY_HELP";
					break;
				case 521:
					code = "KEY_MAIL";
					args.type = 1;
					break;
				case 561:
					code = "KEY_IME";
					break;
				case 562:
					code = "KEY_BROADCAST";
					args.type = 1;
					break;
				case 563:
					code = "KEY_TV";
					args.type = 1;
					break;
				case 564:
					code = "KEY_AUDIO";
					args.type = 1;
					break;
				case 567:
					code = "KEY_INFO";
					break;
				case 595:
					code = "KEY_VOLUME_UP";
					args.type = 1;
					break;
				case 596:
					code = "KEY_VOLUME_DOWN";
					args.type = 1;
					break;
				case 593:
					code = "KEY_CHANNEL_UP";
					break;
				case 594:
					code = "KEY_CHANNEL_DOWN";
					break;
				case 597:
					code = "KEY_MUTE";
					args.type = 1;
					break;
				case 802:
				case 598:
					code = "KEY_AUDIO_MODE";
					break;
				case 832:
				case 442:
					code = "KEY_RED";
					break;
				case 833:
				case 113:
					code = "KEY_GREEN";
					break;
				case 834:
				case 114:
					code = "KEY_YELLOW";
					break;
				case 835:
				case 115:
					code = "KEY_BLUE";
					break;
				case 8000:
					code = "DVB_BEGIN_TUNE_DELIVERY";
					break;
				case 8001:
					code = "DVB_TUNE_SUCCESS";
					args.type = 1;
					break;
				case 8002:
					code = "DVB_TUNE_FAILED";
					args.type = 1;
					break;
				case 8010:
					code = "DVB_SEARCH_FINISHED";
					break;
				case 8011:
					code = "DVB_SEARCH_FAILED";
					break;
				case 8020:
					code = "DVB_SERVICE_READY";
					break;
				case 8040:
					code = "DVB_NIT_READY";
					break;
				case 8041:
					code = "DVB_NIT_CHANGED";
					args.type = 1;
					break;
				case 8050:
					code = "DVB_PAT_TIMEOUT";
					break;
				case 8080:
					code = "DVB_TDT_READY";
					break;
				case 8081:
					code = "DVB_TDT_TIMEOUT";
					break;
				case 8100:
					code = "DVB_EIT_SCHEDULE_READY";
					break;
				case 8101:
					code = "DVB_EIT_TIMEOUT";
					break;
				case 8103:
					code = "DVB_EIT_REFRESH_EVENT";
					break;
				case 8110:
					code = "DVB_EIT_PF_READY";
					break;
				case 8111:
					code = "EIS_DVB_EIT_SERVICE_PF_READY";
					break;
				case 8120:
					code = "DVB_EIT_SEARCH_FINISHED";
					break;
				case 8122:
					code = "EIS_DVB_EIT_PROGRAM_SEARCH_FINISHED";
					break;
				case 8130:
					code = "DVB_NVOD_PF_FINISHED";
					break;
				case 8131:
					code = "DVB_EIT_NVOD_SCHEDULE_FINISHED";
					break;
				case 8140:
					code = "DVB_EIT_REQUEST_DATA_FINISHED";
					break;
				case 8280:
					code = "DVB_STARTUP_FINISH";
					break;
				case 8170:
					code = "DVB_DATA_NAVIGATE_CHANGE";
					break;
				case 8175:
					code = "DVB_PROGRAM_INTERACTIVE";
					break;
				case 8177:
					code = "EIS_DVB_PUSH_MAIL_NOTIFY";
					break;
				case 8300:
					code = "DVB_CHANNEL_OPEN";
					break;
				case 8301:
					code = "DVB_CHANNEL_CLOSE";
					break;
				case 8302:
					code = "DVB_LOCKED_CHNANEL";
					args.type = 1;
					break;
				case 8303:
					code = "DVB_CHANNEL_CHANGED";
					args.type = 1;
					break;
				case 8305:
					code = "EIS_DVB_CHANNEL_OPEN_SUCCESS";
					break;
				case 8306:
					code = "DVB_CHANNEL_INFO_CHECK_SUCCESS";
					break;
				case 8307:
					code = "DVB_CHANNEL_INFO_CHECK_FAILED";
					break;
				case 8330:
					code = "DVB_PROGRAM_READY_OPEN";
					args.type = 1;
					break;
				case 8410:
					code = "EIS_DVB_APPMANAGER_DOWNLOAD_FAILED";
					break;
				case 8400:
					code = "EIS_DVB_APPMANAGER_INSTALL_START";
					break;
				case 8401:
					code = "EIS_DVB_APPMANAGER_INSTALL_SUCCESS";
					break;
				case 8402:
					code = "EIS_DVB_APPMANAGER_INSTALL_FAILED";
					break;
				case 8403:
					code = "EIS_DVB_APPMANAGER_INSTALL_ALL_FINISHED";
					break;
				case 8420:
					code = "EIS_DVB_APPMANAGER_PRELOAD_START";
					args.type = 0;
					break;
				case 5500:
					code = "EIS_IP_NETWORK_CONNECT";
					args.type = 1;
					break;
				case 5501:
					code = "EIS_IP_NETWORK_DISCONNECT";
					args.type = 1;
					break;
				case 5502:
					code = "EIS_IP_NETWORK_READY";
					args.type = 1;
					break;
				case 5503:
					code = "EIS_IP_NETWORK_FAILED";
					args.type = 1;
					break;
				case 5520:
					code = "EIS_IP_NETWORK_PING_RESPONSE";
					break;
				case 5550:
					code = "DVB_CABLE_CONNECT_SUCCESS";
					args.type = 1;
					break;
				case 5551:
					code = "DVB_CABLE_CONNECT_FAILED";
					args.type = 1;
					break;
				case 5300:
					code = "CA_INSERT_SMARTCARD";
					args.type = 1;
					break;
				case 5301:
					code = "CA_EVULSION_SMARTCARD";
					args.type = 1;
					break;
				case 5311:
					code = "EIS_CA_PUBLIC_TYPE_FIXED";
					break;
				case 5350:
				case 21041:
					code = "CA_MESSAGE_OPEN";
					args.type = 1;
					break;
				case 5351:
				case 21042:
					code = "CA_MESSAGE_CLOSE";
					args.type = 1;
					break;
				case 5352:
					code = "EIS_CA_INFORMATION_UPDATE";
					break;
				case 5355:
					code = "EIS_CA_OSD_UP_OPEN";
					break;
				case 5356:
					code = "EIS_CA_OSD_UP_CLOSE";
					break;
				case 5360:
					code = "EIS_CA_OSD_B0TTOM_OPEN";
					break;
				case 5361:
					code = "EIS_CA_OSD_B0TTOM_CLOSE";
					break;
				case 5365:
					code = "EIS_CA_FINGERPRINT_OPEN";
					break;
				case 5366:
					code = "EIS_CA_FINGERPRINT_CLOSE";
					break;
				case 5370:
					code = "EIS_CA_MAIL_NEW_OPEN";
					break;
				case 5371:
					code = "EIS_CA_MAIL_FULL_OPEN";
					break;
				case 5372:
					code = "EIS_CA_MAIL_CLOSE";
					break;
				case 5375:
					code = "EIS_CA_DISENTITLE_OPEN";
					break;
				case 5376:
					code = "EIS_CA_DISENTITLE_CLOSE";
					break;
				case 5380:
					code = "EIS_CA_PROGRESS_BAR_OPEN";
					break;
				case 5381:
					code = "EIS_CA_PROGRESS_BAR_CLOSE";
					break;
				case 5400:
					code = "MP3_DOWNLOAD_SUCCESS";
					break;
				case 5401:
					code = "MP3_DOWNLOAD_FAILED";
					break;
				case 5402:
					code = "MP3_NO_MEMORY";
					break;
				case 5403:
					code = "MP3_OPEN_SOURCE_FAILED";
					break;
				case 5404:
					code = "MP3_PLAY_FINISH";
					break;
				case 5410:
					code = "MP3_WORDS_DOWNLOAD_SUCCESS";
					break;
				case 5412:
					code = "MP3_WORDS_SHOW";
					break;
				case 5411:
					code = "MP3_WORDS_DOWNLOAD_FAILED";
					break;
				case 5990:
					code = "EIS_MISC_THIRD_PARTY_STOCK_EXIT";
					args.type = 1;
					break;
				case 5991:
					code = "EIS_MISC_THIRD_PARTY_APPLICATION_OPEN_FAILED";
					args.type = 1;
					break;
				case 6050:
					code = "EIS_DEVICE_DECODER_NORMAL";
					args.type = 1;
					break;
				case 6051:
					code = "EIS_DEVICE_DECODER_HUNGER";
					args.type = 1;
					break;
				case 8380:
					code = "EIS_DVB_UPGRADE_FORCE";
					args.type = 1;
					break;
				case 8381:
					code = "EIS_DVB_UPGRADE_MANUAL";
					args.type = 1;
					break;
				case 8383:
					code = "EIS_DVB_UPGRADE_FAILED";
					args.type = 1;
					break;
				case 8309:
					code = "EIS_DVB_CHANNEL_PREVIWE";
					args.type = 1;
					break;
				case 8310:
					code = "EIS_DVB_CHANNEL_NO_AUTHORIZE";
					args.type = 1;
					break;
				case 8424:
					code = "DVB_APPMANAGER_MONITOR_UPDATE";
					args.type = 1;
					break;
				case 8430:
					code = "EIS_DVB_APPMANAGER_TMCONTENT_CHANGED";
					args.type = 1;
					break;
				case 8335:
					code = "EIS_DVB_ALARM_READY";
					args.type = 1;
					break;
				case 5973:
					code = "EIS_MISC_EXIT_SYSTEM";
					args.type = 1;
					break;
				case 5974:
					code = "EIS_MISC_HTML_OPEN_FINISHED";
					args.type = 1;
					break;
				case 5975:
					code = "EIS_MISC_HTML_OPEN_START";
					break;
				case 4404:
					code = "EIS_STDMESSAGE_NOT_FOUND";
					args.type = 1;
					break;
				case 4408:
					code = "EIS_STDMESSAGE_REQUEST_TIMEOUT";
					args.type = 1;
					break;
				case 5978:
					code = "EIS_MISC_STOCK_CLOSE";
					break;
				case 5202:
					code = "VOD_PREPAREPLAY_SUCCESS";
					args.type = 1;
					break;
				case 5203:
					code = "EIS_VOD_CONNECT_FAILED";
					break;
				case 5205:
					code = "EIS_VOD_PLAY_SUCCESS";
					break;
				case 5206:
					code = "EIS_VOD_PLAY_FAILED";
					break;
				case 5209:
					code = "EIS_VOD_PROGRAM_BEGIN";
					break;
				case 5210:
					code = "EIS_VOD_PROGRAM_END";
					break;
				case 5211:
					code = "EIS_VOD_RELEASE_SUCCESS";
					break;
				case 5222:
					code = "EIS_VOD_START_BUFF";
					break;
				case 5223:
					code = "EIS_VOD_STOP_BUFF";
					break;
				case 5224:
					code = "EIS_VOD_OUT_OF_RANGE";
					break;
				case 5225:
					code = "EIS_VOD_USER_EXCEPTION";
					break;
				case 5226:
				case 22201:
					code = "EIS_VOD_GET_PARAMETER_SUCCESS";
					args.type = 1;
					break;
				case 5227:
				case 22202:
					code = "EIS_VOD_GET_PARAMETER_FAILED";
					args.type = 1;
					break;
				case 6001:
					code = "EIS_DEVICE_USB_INSERT";
					break;
				case 6002:
					code = "EIS_DEVICE_USB_INSTALL";
					break;
				case 6003:
					code = "EIS_DEVICE_USB_DELETE";
					break;
				case 9001:
					code = "CHANNEL_LIST_REFRESH";
					break;
				case 9002:
					code = "CHANNEL_NOT_FOUND";
					args.type = 1;
					break;
				case 9003:
					code = "SHOW_APP_NOTE_MESSAGE";
					args.type = 1;
					break;
				case 9004:
					code = "HIDE_APP_NOTE_MESSAGE";
					args.type = 1;
					break;
				case 9005:
					code = "MANUAL_CHECK_APP_NOTE";
					args.type = 1;
					break;
				case 5755:
					code = "MANUAL_CHECK_SHENGCHAN_NOTE";
					args.type = 1;
					break;
				case 5785:
					code = "EIS_APP_PAUSE";
					args.type = 1;
					break;
				case 5786:
					code = "EIS_APP_RESUME";
					args.type = 1;
					break;
				case 8552:
					code = "KEY_MOSAIC_UPDATE";
					args.type = 1;
					break;
				case 5711:
					code = "EIS_SPEECH_RECOGNITION_COMMAND";
					args.type = 1;
					break;
				case 11132:
					code = "CA_AREACODE_CHANGE";
					break;
				default:
					args.type = 1;
					break
			}
		}
		return {
			code: code,
			args: args,
			name: name
		}
	}
};
//ajax对象
/* 使用方法：
    var ajaxObj=new AjaxRequest;
    ajaxObj.method="POST";
    ajaxObj.url="URL地址";
    ajaxObj.content ="参数";
    ajaxObj.content_type ="";
    ajaxObj.callback=function(xmlobj) {
        var jsonObj = eval('(' + xmlobj.responseText + ')');
    };
    ajaxObj.error=function(){
    };
    ajaxObj.send();
 *
 */
function AjaxRequest() {
	var xmlObj = false;
	var CBfunc, ObjSelf;
	ObjSelf = this;
	try {
		xmlObj = new XMLHttpRequest;
	} catch(e) {
		try {
			xmlObj = new ActiveXObject("MSXML2.XMLHTTP");
		} catch(e2) {
			try {
				xmlObj = new ActiveXObject("Microsoft.XMLHTTP");
			} catch(e3) {
				xmlObj = false;
			}
		}
	}
	if(!xmlObj) {
		return false;
	}
	this.method = "POST";
	this.url;
	this.async = true;
	this.content = "";
	this.content_type = ""; // 指定类型，如果POST的是xml类型，应设置为："text/xml;charset=utf-8"
	this.callback = function(cbobj) {
		return;
	};
	this.error = function(cbobj) {
		return;
	};
	this.abort = function() {
		xmlObj.abort();
	};
	this.send = function() {
		if(!this.method || !this.url || !this.async) {
			return false;
		}
		xmlObj.open(this.method, this.url, this.async);
		if(this.content_type != "") {
			xmlObj.setRequestHeader("Content-Type", this.content_type);
		} else if(this.method.toUpperCase() == "POST") {
			xmlObj.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
		}
		xmlObj.onreadystatechange = function() {
			if(xmlObj.readyState == 4) {
				if(xmlObj.status == 200) {
					ObjSelf.callback(xmlObj);
				} else {
					ObjSelf.error(xmlObj);
				}
			}
		};
		if(this.method.toUpperCase() == "POST") {
			xmlObj.send(this.content);
		} else {
			xmlObj.send(null);
		}
	};
};

// 删除左右两端的空格
function trim(str) {　　
	return str.replace(/(^\s*)|(\s*$)/g, "");
}

// 链接地址编码(传递的参数为url地址时必须使用)
function url2hex(str) {
	var a = str.split("");
	var result = '';
	for(var i = 0; i < a.length; i++) {
		if(a[i] == '/')
			result += '%2F';
		else if(a[i] == ':')
			result += '%3A';
		else if(a[i] == '?')
			result += '%3F';
		else if(a[i] == '=')
			result += '%3D';
		else if(a[i] == '&')
			result += '%26';
		else if(a[i] == '%')
			result += '%25';
		else if(a[i] == ' ')
			result += '%20';
		else if(a[i] == '+')
			result += '%2B';
		else if(a[i] == ',')
			result += '%2c';
		else
			result += a[i];
	}
	return result;
}

// 链接地址解码
function hex2url(str) {
	str = str.replace(/\%2F/g, "/");
	str = str.replace(/\%3A/g, ":");
	str = str.replace(/\%3F/g, "?");
	str = str.replace(/\%3D/g, "=");
	str = str.replace(/\%26/g, "&");
	str = str.replace(/\%25/g, "%");
	str = str.replace(/\%20/g, " ");
	str = str.replace(/\%2B/g, "+");
	str = str.replace(/\%2C/g, ",");
	return str;
}

// 获取dom对象
function $(__id) {
	return document.getElementById(__id);
}

// 判断是否为空
function isNull(obj) {
	return(typeof(obj) == "undefined") || (obj == null);
}

// 获取cookie
function getCookie(cookiename) {
	var cookievalue = '';
	var strCookie = document.cookie;
	var arrCookie = strCookie.split(";");
	for(var i = 0; i < arrCookie.length; i++) {
		var arr = arrCookie[i].split("=");
		if(cookiename + '' == trim(arr[0])) {
			cookievalue = trim(arrCookie[i].substring(arrCookie[i].indexOf('=') + 1));
			break;
		}
	}
	return unescape(cookievalue.replace(/\"/g, ""));
}

// 删除cookie
function delCookie(sName) {
	document.cookie = sName + "=;path=/; expires=Fri, 31 Dec 1999 23:59:59 GMT;";
}

// 设置cookie
function setCookie(sName, sValue) {
	document.cookie = sName + "=" + escape(sValue) + ";path=/;expires=;";
}

//获取路由所需参数(stbid、OPK、ip、mac、stb_type)
function getRouteParam() {
	var r_opk = get_opk();
	var r_stbid = get_stbid();
	var r_ip = "";
	var r_mac = "";
	if(check_iPanelBox() || check_AndroidBox()) {
		r_ip = network.ethernets[0].IPs[0].address;
		r_mac = hardware.STB.serialNumber;
	}
	var r_type = "iPanel";
	if(check_AndroidBox()) r_type = "Android";
	else if(check_iPanelBox()) r_type = "iPanel";
	return "stbid=" + r_stbid + "&opk=" + r_opk + "&ip=" + r_ip + "&mac=" + r_mac + "&stb_type=" + r_type;
}

// 获取OPK区域
function get_opk() {
	var chk_opk = "";
	if(check_iPanelBox() || check_AndroidBox()) {
		try {
			var sysTable = DataAccess.getSystemPropertyTable();
			if(sysTable > 0) {
				var data = DataAccess.getProperty(sysTable, "operator");
				var obj = (new Function("return " + data))();
				chk_opk = obj.key;
			}
		} catch(error) {}
	}
	if(typeof(chk_opk) == "undefined" || chk_opk == "") chk_opk = getCookie("opk");
	if(isNaN(chk_opk)) return "";
	else return chk_opk;
}

// 获取智能卡号
function get_stbid() {
	var ca_number = "";
	if(check_IptvBox() || check_Stv()) {
		ca_number = Authentication.CTCGetConfig("userId");
	} else {
		if(typeof(CAManager) != "undefined") ca_number = CAManager.cardSerialNumber;
	}

	if(typeof(ca_number) == "undefined") ca_number = "";
	if(ca_number == "") ca_number = getCookie("stbid");
	if(ca_number == "")
		ca_number = iPanel.getGlobalVar("ca_number");
	else
		iPanel.setGlobalVar("ca_number", ca_number);
	if(typeof(ca_number) == "undefined") ca_number = "";
	if(ca_number == "null") ca_number = "";
	return ca_number;
}

// 判断是否是ipanel盒子
function check_iPanelBox() {
	if(typeof(iPanelJavaInspector) != "undefined") return false;
	var n_ver = navigator.appVersion;
	return(n_ver.toLowerCase().indexOf("ipanel") != -1 && n_ver.indexOf("JoySee") == -1 && n_ver.toLowerCase().indexOf("advance") == -1);
}

// 判断是否是安卓盒子
function check_AndroidBox() {
	if(typeof(iPanelJavaInspector) != "undefined" || (navigator.appVersion.toLowerCase().indexOf("btnandroidbox") != -1)) {
		return true;
	}
	return false;
}

// 判断是否是IPTV盒子
function check_IptvBox() {
	if(navigator.appVersion.toLowerCase().indexOf("iptvbox") != -1) {
		return true;
	}
	return false;
}

function check_Stv() {
	if(typeof(iPanel) != "undefined" && typeof(iPanel.misc) != "undefined" && iPanel.misc.isBuildAAR()) {
		return true;
	}
	return false;
}

// 获取url带的参数：(地址，参数名称)
function getUrlParam(url, paras) {
	if(trim(url) == '') return "";
	var paraString = url.substring(url.indexOf("?") + 1, url.length).split("&");
	var paraObj = {}
	for(var i = 0; i < paraString.length; i++) {
		j = paraString[i];
		paraObj[j.substring(0, j.indexOf("=")).toLowerCase()] = j.substring(j.indexOf("=") + 1, j.length);
	}
	var returnValue = paraObj[paras.toLowerCase()];
	if(typeof(returnValue) == "undefined") {
		return "";
	} else {
		return returnValue;
	}
}

// 跳转页面（跳转地址，返回地址）
function go(url, back_url) {
	back_url = typeof(back_url) == "undefined" ? page_url : back_url;
	if(url.indexOf("?") > 0)
		window.location.href = url + "&stbid=" + stbid + "&return_url=" + url2hex(back_url);
	else window.location.href = url + "?stbid=" + stbid + "&return_url=" + url2hex(back_url);
}

// 返回上一级页面
function go_back() {
	if(typeof(return_url) == "undefined" || null == return_url || "" == return_url)
		history.back();
	else
		window.location.href = hex2url(return_url);
}
// 返回首页
function go_home() {
	window.location.href = iPanel.getGlobalVar("tvPortalUrl");
}

// 按键事件拦截
document.onkeydown = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	var mapped_evt = Event.mapping(evt);
	return eventHandler(mapped_evt, 1)
};
document.onirkeypress = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	var mapped_evt = Event.mapping(evt);
	return eventHandler(mapped_evt, 1)
};
document.onkeypress = function(event) {
	var nversion = navigator.userAgent.toLowerCase();
	if(nversion.indexOf("ipanel") == -1) {
		if(nversion.indexOf("firefox") >= 0) {
			return 0;
		}
		if(nversion.indexOf("msie") >= 0) {
			return 0;
		}
		if(nversion.indexOf("chrome") >= 0) {
			return 0;
		}
		if(nversion.indexOf("opera") >= 0) {
			return 0;
		}
		if(nversion.indexOf("safari") >= 0) {
			return 0;
		}
	}
	var evt = event ? event : (window.event ? window.event : null);
	var mapped_evt = Event.mapping(evt);
	return eventHandler(mapped_evt, 1)
};
document.onsystemevent = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	var mapped_evt = Event.mapping(evt);
	// 播放器的事件
	if(typeof(SimplePlayer) != "undefined" && mapped_evt.code.indexOf("KEY_") == -1) {
		return SimplePlayer.eventHandler(mapped_evt, 1);
	}
	return eventHandler(mapped_evt, 1)
};
// 可自行在页面增加 eventHandler方法，进行按键逻辑控制，如下：
/**
function eventHandler(eventObj, type) {
	 switch (eventObj.code) {
        case "KEY_LEFT":
            break;
        case "KEY_RIGHT":
            break;
        case "KEY_UP":
            break;
        case "KEY_DOWN":
            break;
        case "KEY_SELECT":
            break;
        case "KEY_BACK":
            break;
        default:
            break;
    }
    return 2;
}
**/

// 根据栏目ID获取子栏目列表  (page=0 返回第一页数据和数据量信息)
var ajaxFolder = null;

function getSubFolders(page, rows, folder_id, callback, img_width) {
	if(ajaxFolder) return;
	img_width = typeof(img_width) == "undefined" ? "178" : img_width;
	ajaxFolder = new AjaxRequest;
	ajaxFolder.method = "POST";
	ajaxFolder.url = EPG_BASE_URL + "base/getitems/folder";
	ajaxFolder.content = "stbid=" + stbid + "&foldercode=" + folder_id + "&page=" + page + "&rows=" + rows + "&img_width=" + img_width;
	ajaxFolder.callback = function(xmlobj) {
		ajaxFolder = null;
		callback(xmlobj);
	};
	ajaxFolder.error = function(xmlobj) {
		ajaxFolder = null;
	};
	ajaxFolder.send();
}

//根据栏目ID获取内容列表 
var ajaxContent = null;

function getContents(page, rows, folder_id, callback, img_width) {
	if(ajaxContent) return;
	img_width = typeof(img_width) == "undefined" ? "178" : img_width;
	ajaxContent = new AjaxRequest;
	ajaxContent.method = "POST";
	ajaxContent.url = EPG_BASE_URL + "base/getitems/content";
	ajaxContent.content = "stbid=" + stbid + "&foldercode=" + folder_id + "&page=" + page + "&rows=" + rows + "&img_width=" + img_width;
	ajaxContent.callback = function(xmlobj) {
		ajaxContent = null;
		callback(xmlobj);
	};
	ajaxContent.error = function(xmlobj) {
		ajaxContent = null;
	};
	ajaxContent.send();
}

//根据栏目id和媒资包ID获取子集列表  
var ajaxPkg = null;

function getPkgItems(page, rows, folder_id, asset_id, callback, img_width) {
	if(ajaxPkg) return;
	img_width = typeof(img_width) == "undefined" ? "178" : img_width;
	ajaxPkg = new AjaxRequest;
	ajaxPkg.method = "POST";
	ajaxPkg.url = EPG_BASE_URL + "base/getitems/pkg";
	ajaxPkg.content = "stbid=" + stbid + "&foldercode=" + folder_id + "&code=" + asset_id + "&page=" + page + "&rows=" + rows + "&img_width=" + img_width;
	ajaxPkg.callback = function(xmlobj) {
		ajaxPkg = null;
		callback(xmlobj);
	};
	ajaxPkg.error = function(xmlobj) {
		ajaxPkg = null;
	};
	ajaxPkg.send();
}

// 获取栏目、内容的详情
var ajaxDetail = null;

function getDetail(folder_id, asset_id, callback, img_width) {
	if(ajaxDetail) return;
	img_width = typeof(img_width) == "undefined" ? "178" : img_width;
	ajaxDetail = new AjaxRequest;
	ajaxDetail.method = "POST";
	ajaxDetail.url = EPG_BASE_URL + "base/getitems/detail";
	ajaxDetail.content = "stbid=" + stbid + "&foldercode=" + folder_id + "&code=" + asset_id + "&img_width=" + img_width;
	ajaxDetail.callback = function(xmlobj) {
		ajaxDetail = null;
		callback(xmlobj);
	};
	ajaxDetail.error = function(xmlobj) {
		ajaxDetail = null;
	};
	ajaxDetail.send();
}

//内容详情页或播放页（栏目ID，内容ID，子集ID, 返回地址），子集ID只有在电视剧或媒资包的时候需要传,其他时候填空字符串即可
function vod_detail(folder_id, asset_id, item_id, back_url, not_list) {
	not_list = typeof(not_list) == "undefined" ? false : not_list;
	item_id = typeof(item_id) == "undefined" ? "" : item_id;
	folder_id = typeof(folder_id) == "undefined" ? "" : folder_id;
	back_url = typeof(back_url) == "undefined" ? page_url : back_url;
	window.location.href = EPG_BASE_URL + "base/detail?stbid=" + stbid + "&foldercode=" + folder_id + "&code=" + asset_id + "&itemcode=" + item_id + "&not_list=" + not_list + "&return_url=" + url2hex(back_url);
}

var ajaxPlay = null;
// 获取点播播放地址（栏目ID，内容ID，子集ID,是否记录播放历史，是否试看)
function play_vod(folder_id, asset_id, item_id, history_flag, preview_flag, callback) {
	console.log("cjx-play_vod");
	item_id = typeof(item_id) == "undefined" ? "" : item_id;
	history_flag = typeof(history_flag) == "undefined" ? false : history_flag;
	preview_flag = typeof(preview_flag) == "undefined" ? false : preview_flag;
	if(ajaxPlay) return;
	ajaxPlay = new AjaxRequest;
	ajaxPlay.method = "POST";
	ajaxPlay.url = EPG_BASE_URL + "base/getitems/play_vod?stbid=" + stbid + "&folder_id=" + folder_id + "&asset_id=" + asset_id + "&item_id=" + item_id + "&history_flag=" + history_flag + "&preview_flag=" + preview_flag;

	ajaxPlay.content = "";
	ajaxPlay.callback = function(xmlobj) {
		ajaxPlay = null;
		callback(xmlobj);
	};
	ajaxPlay.error = function(xmlobj) {
		ajaxPlay = null;
	};
	ajaxPlay.send();

}

// 获取回看播放地址（回看节目ID，是否记录播放历史)
function play_huikan(asset_id, history_flag, callback) {
	asset_id = typeof(asset_id) == "undefined" ? "" : asset_id;
	history_flag = typeof(history_flag) == "undefined" ? false : history_flag;
	if(ajaxPlay) return;
	ajaxPlay = new AjaxRequest;
	ajaxPlay.method = "POST";
	ajaxPlay.url = EPG_BASE_URL + "base/getitems/play_huikan";
	ajaxPlay.content = "stbid=" + stbid + "&asset_id=" + asset_id + "&history_flag=" + history_flag;
	ajaxPlay.callback = function(xmlobj) {
		ajaxPlay = null;
		callback(xmlobj);
	};
	ajaxPlay.error = function(xmlobj) {
		ajaxPlay = null;
	};
	ajaxPlay.send();
}

// 获取时移播放地址（频道service_id，起始时间（20190724120000）)起始时间为空，则为当前时间点
// 特别注意：时移会返回seek_seconds，需要播放器播放成功后，调用seek，调用前 GlobalVarManager.setItemStr("seekTstv", "tstv");
/*如： SimplePlayer.begin_play_event = function() {
		if(seek_seconds>=0){
        	GlobalVarManager.setItemStr("seekTstv", "tstv");
        	SimplePlayer.mediaPlayer.seek(1,seek_seconds);
    	}
	};
*/
function play_shiyi(service_id, start_time, callback) {
	if(ajaxPlay) return;
	ajaxPlay = new AjaxRequest;
	ajaxPlay.method = "POST";
	ajaxPlay.url = EPG_BASE_URL + "base/getitems/play_shiyi";
	ajaxPlay.content = "stbid=" + stbid + "&service_id=" + service_id + "&start_time=" + start_time;
	ajaxPlay.callback = function(xmlobj) {
		ajaxPlay = null;
		callback(xmlobj);
	};
	ajaxPlay.error = function(xmlobj) {
		ajaxPlay = null;
	};
	ajaxPlay.send();
}

//获取直播播放地址
function getZhiboUrl(_channel_id) {
	var ajaxObj = new AjaxRequest;
	ajaxObj.method = "post";
	ajaxObj.url = EPG_BASE_URL + "base/play/zb?logflag=false&just_play=true&justurl=true&channel_id=" + _channel_id + "&stbid=" + stbid;
	ajaxObj.callback = function(xmlobj) {
		eval("var tmp = " + xmlobj.responseText);
		var playurl = tmp.playurl;
		getRtsp(playurl);
	};
	ajaxObj.error = function() {

	};
	ajaxObj.send();
}

//dealData.set("key1", "aaa");
//dealData.get("key1");
(function(_win) {

	var dealData = function() {
		var self = this;

		/* 当前浏览器类型，外部调用checkBrowser方法 */
		this.browserType = null;

		this.checkBrowser = function() {
			if(this.browserType == null) {
				var userAgent = navigator.userAgent.toLowerCase();
				if(userAgent.indexOf('ipanel') != -1) {
					this.browserType = 'iPanel';
				} else if(userAgent.indexOf('chrome') != -1) {
					this.browserType = 'Chrome';
				} else if(userAgent.indexOf('firefox') != -1) {
					this.browserType = 'Firefox';
				} else if(userAgent.indexOf('opera') != -1) {
					this.browserType = 'Opera';
				} else if(userAgent.indexOf('safari') != -1) {
					this.browserType = 'Safari';
				} else if(userAgent.indexOf('msie') != -1) {
					this.browserType = 'IE';
				} else {
					this.browserType = 'other';
				}
			}
			return this.browserType;
		};

		/* 设置和获取跨页面全局变量 */
		this.set = function(_key, _value) {
			if(typeof _key != 'undefined' && typeof _value != 'undefined') {
				if(self.checkBrowser() == "iPanel") {
					iPanel.eventFrame.GMObj_globalVar[_key] = _value;
				} else {
					var tmpStr = JSON.stringify(_value);
					sessionStorage.setItem(_key, tmpStr);
				}
			}
			return this;
		};
		this.get = function(_key) {
			if(typeof _key != 'undefined') {
				if(self.checkBrowser() == "iPanel") {
					return(typeof iPanel.eventFrame.GMObj_globalVar[_key] != 'undefined' ? iPanel.eventFrame.GMObj_globalVar[_key] : null);
				} else {
					var tmpStr = sessionStorage.getItem(_key);
					return(tmpStr != null ? JSON.parse(tmpStr) : null);
				}
			} else {
				return null;
			}
		};
		this.del = function(_key) {
			if(typeof _key != 'undefined') {
				if(self.checkBrowser() == "iPanel") {
					iPanel.eventFrame.GMObj_globalVar[_key] = null;
				} else {
					sessionStorage.removeItem(_key);
				}
			}
			return this;
		};
	};

	_win.dealData = new dealData();
})(window);