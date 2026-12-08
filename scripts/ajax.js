
function AjaxRequest() {
    var xmlObj = false;
    var CBfunc, ObjSelf;
    ObjSelf = this;

    try {
        xmlObj = new XMLHttpRequest();
    } catch (e) {
        try {
            xmlObj = new ActiveXObject("MSXML2.XMLHTTP");
        } catch (e2) {
            try {
                xmlObj = new ActiveXObject("Microsoft.XMLHTTP");
            } catch (e3) {
                xmlObj = false;
            }
        }
    }

    if (!xmlObj) {
        return false;
    }

    this.method = "POST";
    this.url;
    this.async = true;
    this.content = "";

    this.callback = function (cbobj) {
        return;
    };

    this.error = function (cbobj) {
        return;
    };

    this.abort = function () {
        xmlObj.abort();
    };

    this.checkNetwork = function () {
        if (
            navigator.appVersion.indexOf("EIS iPanel 3.0") != -1 &&
            navigator.appVersion.indexOf("JoySee") == -1
        ) {
            var ethernetItem = network.ethernets[0];
            var net_status = ethernetItem.LANStatus;
            var wifiStatus = 0;
            var wifiClient = network.WiFiClients[0];

            if (typeof wifiClient != "undefined") {
                wifiStatus = wifiClient.status;
            }

            var cmStatus = 0;
            var CM = network.CMs[0];

            if (typeof CM != "undefined") {
                cmStatus = CM.status;
            }

            var netFlag = false;

            if (
                net_status == 0 ||
                (net_status != 3 && network.ethernets[0].DHCPEnable == 1)
            ) {
                netFlag = false;
            } else {
                netFlag = true;
            }

            if (netFlag || wifiStatus == 3 || cmStatus == 1) {
                net_status = "1";
            } else {
                net_status = "0";
            }

            return net_status;
        } else {
            return "1";
        }
    };

    this.send = function () {
        if (!this.method || !this.url || !this.async) {
            return false;
        }

        if (this.checkNetwork() == "0") {
            return false;
        }

        xmlObj.open(this.method, this.url, this.async);

        if (this.Authorization) {
            xmlObj.setRequestHeader("open_tk", this.Authorization);
        }

        if (this.method.toUpperCase() == "POST") {
            //xmlObj.setRequestHeader("Content-Type", "application/x-www-form-urlencoded")
            xmlObj.setRequestHeader("Content-Type", "text/html");
        }

        xmlObj.onreadystatechange = function () {
            if (xmlObj.readyState == 4) {
                if (xmlObj.status == 200) {
                    ObjSelf.callback(xmlObj);
                } else {
                    ObjSelf.error(xmlObj);
                }
            }
        };

        if (this.method.toUpperCase() == "POST") {
            xmlObj.send(this.content);
        } else {
            xmlObj.send(null);
        }
    };
}

var ajaxObj = null;

function send_tvrate_log(msg, prefix) {
    ajaxObj = new AjaxRequest();
    ajaxObj.method = "POST";
    ajaxObj.url = "http://hdtv.xmbtn.com/hdtv/sendmsg/ajax/log";
    ajaxObj.content =
        "msg=" + encodeURIComponent(encodeURIComponent(msg)) + "&prefix=" + prefix;

    ajaxObj.callback = function (xmlobj) {
        ajaxObj = null;
    };

    ajaxObj.send();
}


function AjaxRequestJSON_2() {
    var xmlObj = false;
    var CBfunc, ObjSelf;
    ObjSelf = this;

    try {
        xmlObj = new XMLHttpRequest();
    } catch (e) {
        try {
            xmlObj = new ActiveXObject("MSXML2.XMLHTTP");
        } catch (e2) {
            try {
                xmlObj = new ActiveXObject("Microsoft.XMLHTTP");
            } catch (e3) {
                xmlObj = false;
            }
        }
    }

    if (!xmlObj) {
        return false;
    }

    this.method = "POST";
    this.url;
    this.async = true;
    this.content = "";
    this.Referer = "";
    this.client = "";
    this.UserAgent = "";

    this.callback = function (cbobj) {
        return;
    };

    this.error = function (cbobj) {
        return;
    };

    this.send = function () {
        if (!this.method || !this.url || !this.async) {
            return false;
        }

        xmlObj.open(this.method, this.url, this.async);

        if (this.method.toUpperCase() == "POST") {
            xmlObj.setRequestHeader("Content-Type", "text/html");
        }

        xmlObj.setRequestHeader("User-Agent", this.UserAgent);

        xmlObj.onreadystatechange = function () {
            if (xmlObj.readyState == 4) {
                if (xmlObj.status == 200) {
                    var data = xmlObj.responseText;
                    var dataObj = {};

                    if (data) {
                        dataObj = eval("(" + data + ")");
                    }

                    ObjSelf.callback(dataObj);
                } else {
                    ObjSelf.error(xmlObj);
                }
            }
        };

        if (this.method.toUpperCase() == "POST") {
            xmlObj.send(this.content);
        } else {
            xmlObj.send(null);
        }
    };
}


function AjaxRequestJSON() {
    var xmlObj = false;
    var CBfunc, ObjSelf;
    ObjSelf = this;

    try {
        xmlObj = new XMLHttpRequest();
    } catch (e) {
        try {
            xmlObj = new ActiveXObject("MSXML2.XMLHTTP");
        } catch (e2) {
            try {
                xmlObj = new ActiveXObject("Microsoft.XMLHTTP");
            } catch (e3) {
                xmlObj = false;
            }
        }
    }

    if (!xmlObj) {
        return false;
    }

    this.method = "POST";
    this.url;
    this.async = true; // false为同步，会出现假死。true为异步
    this.content = "";
    this.contentType = "application/json"; // 默认JSON，兼容原有接口
    this.Referer = "";
    this.client = "";

    this.callback = function (cbobj) {
        return;
    };

    this.error = function (cbobj) {
        return;
    };

    this.send = function () {
        if (!this.method || !this.url || !this.async) {
            return false;
        }

        xmlObj.open(this.method, this.url, this.async);
        xmlObj.withCredentials = false;
		xmlObj.setRequestHeader('Access-Control-Allow-Origin', '*');
        if (this.Authorization) {
            xmlObj.setRequestHeader("open_tk", this.Authorization);
        }

        if (this.Referer) {
            xmlObj.setRequestHeader("Referer", this.Referer);
        }

        if (this.client) {
            xmlObj.setRequestHeader("client", this.client);
        }

        // 根据配置设置Content-Type
        if (this.method.toUpperCase() == "POST" && this.contentType) {
            xmlObj.setRequestHeader("Content-Type", this.contentType);
        }

        xmlObj.onreadystatechange = function () {
            if (xmlObj.readyState == 4) {
                if (xmlObj.status == 200) {
                    var data = xmlObj.responseText;
                    var dataObj = {};

                    if (data) {
                        dataObj = eval("(" + data + ")");
                    }

                    ObjSelf.callback(dataObj);
                } else {
                    ObjSelf.error(xmlObj);
                }
            }
        };

        // 发送请求
        if (this.method.toUpperCase() == "POST") {
            xmlObj.send(this.content);
        } else {
            xmlObj.send(null);
        }
    };
}


// 原有JSON接口测试，不需要修改
function test() {
    var reqJSon = new AjaxRequestJSON();

    reqJSon.url =
        "http://aijiaapp.fjgdwl.com:9001/prodtest/album-api/api/v1/album/query/list";

    reqJSon.method = "POST";
    reqJSon.Referer = "http://aijiaapp.fjgdwl.com:9001/";
    reqJSon.client = "1";
	reqJSon.Authorization = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE2NTUxMDEyNTEsInVzZXJuYW1lIjoiMTU5NTkwNDc5MjcifQ.6519IKL-D_ueL2T34wVE9HljG1Hz3m55Qrru5STZGO0";

    reqJSon.content = '{"tvBoxUid":20220510512222510104}';

    reqJSon.callback = function (dataObj) {
        alert(JSON.stringify(dataObj.data));
    };

    reqJSon.send();
}
