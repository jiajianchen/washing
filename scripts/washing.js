/*
 * 客房电视 - 自助洗衣房
 *
 * 接口依据：洗衣机设备状态查询接口文档(1).docx
 * 运行环境：ES5 + 模板原有 AjaxRequestJSON，兼容老机顶盒浏览器
 *
 * 主流程：
 * init -> loadDevices -> parseResponse -> renderPage -> scheduleRefresh
 *
 * 维护提醒：
 * 修改接口、状态判断、错误处理或刷新逻辑时，同步更新 docs/washing-code-notes.md。
 */
(function (window) {
    "use strict";

    // ==================== 接口与页面配置 ====================
    var API = {
        //BASE: "http://iptv.hengxsoft.com:7777/",
        BASE: "http://10.171.255.233:8084/",
        PATH: "docking/router",
        VERSION: "1.0",
        METHOD: "api.washing.list",
        APPKEY: "bend",
        FORMAT: "json"
    };

    // 后续只需修改上面的 VERSION / METHOD / APPKEY / FORMAT。
    API.QUERY = "v=" + API.VERSION +
        "&method=" + API.METHOD +
        "&appkey=" + API.APPKEY +
        "&format=" + API.FORMAT +
        "&tenantId=";
    API.URL_PREFIX = API.BASE + API.PATH + "?" + API.QUERY;

    var DEFAULT_TENANT_ID = "1794554260795695022";
    var REQUEST_METHOD = "POST";
    var REQUEST_CONTENT_TYPE = "application/x-www-form-urlencoded; charset=UTF-8";
    var REFRESH_SECONDS = 60;
    var REFRESH_TIME = REFRESH_SECONDS * 1000;
    var SCROLL_STEP = 188; // 一行卡片高度，用于遥控器上下键滚动

    // 固定展示文案集中维护，页面逻辑只引用变量。
    var TEXT = {
        DEVICE_TYPE: {
            "211": "洗衣机",
            "212": "烘干机"
        },
        BRAND: {
            "0": "品牌未知",
            "1": "LG"
        },
        STATUS: {
            idle: { label: "空闲", detail: "可使用" },
            running: { label: "运行中", detail: "计时中" },
            fault: { label: "故障", detail: "待检修" },
            offline: { label: "离线", detail: "暂不可用" },
            unknown: { label: "状态未知", detail: "请稍后重试" }
        },
        BUSINESS_ERROR: {
            "23": "设备服务配置异常，请联系酒店服务台",
            "27": "设备查询服务暂不可用，请稍后重试",
            "28": "设备查询服务版本不匹配，请联系酒店服务台",
            "32": "酒店设备参数缺失，请联系酒店服务台"
        },
        MESSAGE: {
            LOADING: "正在获取设备信息...",
            EMPTY: "暂无设备信息",
            DATA_ERROR: "设备信息格式异常，请稍后重试",
            REQUEST_ERROR: "设备信息获取失败，请稍后重试",
            REFRESH_ERROR: "设备信息更新失败，正在显示上次结果；" +
                REFRESH_SECONDS + " 秒后自动重试。",
            NETWORK_ERROR: "网络连接异常，请检查网络后重试",
            NOT_FOUND: "设备查询服务暂不可用，请稍后重试",
            SERVER_ERROR: "设备服务暂时不可用，请稍后重试",
            UNSUPPORTED: "当前电视浏览器不支持设备查询"
        }
    };

    var timer = null;         // 刷新定时器
    var requesting = false;   // 是否有请求正在进行
    var pageVisible = false;  // 页面是否仍在显示
    var hasLoadedData = false; // 是否成功加载过数据

    // ==================== 通用工具 ====================
    function byId(id) {
        return document.getElementById(id);
    }

    // 接口字段统一转换为去空格字符串。
    function asText(value) {
        if (value === null || typeof value === "undefined") {
            return "";
        }
        return String(value).replace(/^\s+|\s+$/g, "");
    }

    // 动态文字统一转义，避免破坏 HTML 结构。
    function escapeHtml(value) {
        return asText(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // 显示或隐藏页面状态提示。
    function showStatus(message, type) {
        var element = byId("statusTips");
        if (!element) {
            return;
        }
        element.className = "portal-status portal-status--" + (type || "empty");
        element.style.display = message ? "block" : "none";
        element.innerHTML = escapeHtml(message || "");
    }

    // 显示最近一次成功获取数据的时间。
    function showTime() {
        var element = byId("updatedAt");
        var date;
        var hour;
        var minute;
        var second;

        if (!element) {
            return;
        }

        date = new Date();
        hour = date.getHours();
        minute = date.getMinutes();
        second = date.getSeconds();
        element.innerHTML = "更新于 " +
            (hour < 10 ? "0" : "") + hour + ":" +
            (minute < 10 ? "0" : "") + minute + ":" +
            (second < 10 ? "0" : "") + second;
    }

    // ==================== 接口数据转换 ====================
    // 状态优先级：离线 > 故障 > 运行中 > 空闲 > 未知。
    function getDeviceState(device) {
        var online = asText(device.online);
        var statusText = asText(device.status);
        var status = statusText === "" ? null : Number(statusText);
        var error = asText(device.error).toUpperCase();

        if (online === "0") {
            return "offline";
        }
        if (online !== "1") {
            return "unknown";
        }
        if (status === 2 || (error && error !== "ERROR_NO")) {
            return "fault";
        }
        if (status === 1) {
            return "running";
        }
        if (status === 0) {
            return "idle";
        }
        return "unknown";
    }

    // 将单个接口设备转换为页面展示对象。
    function normalizeDevice(device) {
        var state = getDeviceState(device);
        var stateInfo = TEXT.STATUS[state];
        var typeValue = asText(device.deviceType);
        var brandValue = asText(device.brand);
        var deviceId = asText(device.deviceId);
        var remainder = asText(device.remainder);
        var brand;
        var detail = stateInfo.detail;

        if (brandValue === "") {
            brand = "品牌未知";
        } else {
            brand = TEXT.BRAND[brandValue] || "品牌" + brandValue;
        }

        if (state === "running") {
            detail = remainder ? "剩余 " + remainder : "计时中";
        }

        return {
            id: deviceId,
            name: asText(device.name) || deviceId || "未命名设备",
            type: TEXT.DEVICE_TYPE[typeValue] || "设备",
            brand: brand,
            model: asText(device.modelNm),
            state: state,
            stateLabel: stateInfo.label,
            detail: detail
        };
    }

    // 校验接口响应，并返回标准化后的设备数组。
    function parseResponse(response) {
        var reasonCode;
        var deviceList;
        var devices = [];
        var i;

        if (!response || typeof response !== "object") {
            throw new Error(TEXT.MESSAGE.DATA_ERROR);
        }

        // HTTP 200 也可能返回业务错误，先判断 reasonCode。
        reasonCode = asText(response.reasonCode);
        if (reasonCode !== "0") {
            throw new Error(TEXT.BUSINESS_ERROR[reasonCode] || TEXT.MESSAGE.REQUEST_ERROR);
        }

        // deviceList=null 表示站点暂无设备，是正常空态。
        deviceList = response.deviceList;
        if (deviceList === null || typeof deviceList === "undefined") {
            return devices;
        }
        if (Object.prototype.toString.call(deviceList) !== "[object Array]") {
            throw new Error(TEXT.MESSAGE.DATA_ERROR);
        }

        // 忽略空设备项和未知字段，兼容后续接口扩展。
        for (i = 0; i < deviceList.length; i++) {
            if (deviceList[i] && typeof deviceList[i] === "object") {
                devices.push(normalizeDevice(deviceList[i]));
            }
        }
        return devices;
    }

    // ==================== 页面渲染 ====================
    // 根据标准化设备数组生成卡片、汇总和空态。
    function renderPage(devices) {
        var count = { idle: 0, running: 0, fault: 0, offline: 0, unknown: 0 };
        var html = "";
        var i;
        var device;
        var meta;
        var summary;
        var listElement = byId("deviceList");

        for (i = 0; i < devices.length; i++) {
            device = devices[i];
            count[device.state] += 1;

            meta = device.type + " · " + device.brand;
            if (device.model) {
                meta += " · " + device.model;
            }

            html += '<div class="device-card device-card--' + device.state + '" ' +
                'data-state="' + device.state + '">' +
                '<div class="device-card__top">' +
                '<div class="device-card__name">' + escapeHtml(device.name) + '</div>' +
                '<div class="device-card__state">' + device.stateLabel + '</div>' +
                '</div>' +
                '<div class="device-card__meta">' + escapeHtml(meta) + '</div>' +
                '<div class="device-card__id">设备编号：' +
                escapeHtml(device.id || "未知") + '</div>' +
                '<div class="device-card__status">' + escapeHtml(device.detail) + '</div>' +
                '</div>';
        }

        if (listElement) {
            listElement.innerHTML = html || '<div class="empty-state">' +
                escapeHtml(TEXT.MESSAGE.EMPTY) + '</div>';
        }

        summary = "共 " + devices.length + " 台设备" +
            " · 空闲 " + count.idle + " 台" +
            " · 运行中 " + count.running + " 台" +
            " · 故障 " + count.fault + " 台" +
            " · 离线 " + count.offline + " 台";
        if (count.unknown > 0) {
            summary += " · 状态未知 " + count.unknown + " 台";
        }
        byId("summary").innerHTML = summary;

        if (devices.length === 0) {
            showStatus(TEXT.MESSAGE.EMPTY, "empty");
        } else {
            showStatus("", "empty");
        }
    }

    // ==================== 错误与刷新 ====================
    // 将网络错误或 HTTP 状态码转换为页面提示。
    function getHttpErrorMessage(xhr) {
        var status = xhr && typeof xhr.status !== "undefined" ? xhr.status : 0;

        if (status === 0) {
            return TEXT.MESSAGE.NETWORK_ERROR;
        }
        if (status === 404) {
            return TEXT.MESSAGE.NOT_FOUND;
        }
        if (status >= 500) {
            return TEXT.MESSAGE.SERVER_ERROR;
        }
        return TEXT.MESSAGE.REQUEST_ERROR;
    }

    // 刷新失败时保留旧数据；首次加载失败时显示完整错误。
    function showError(message) {
        if (hasLoadedData) {
            showStatus(TEXT.MESSAGE.REFRESH_ERROR, "warning");
        } else {
            byId("deviceList").innerHTML = "";
            byId("summary").innerHTML = "设备数据暂不可用";
            byId("updatedAt").innerHTML = "";
            showStatus(message, "error");
        }
        scheduleRefresh();
    }

    // 成功或失败后统一安排下一次刷新。
    function scheduleRefresh() {
        if (timer) {
            window.clearTimeout(timer);
        }
        timer = null;

        if (!pageVisible) {
            return;
        }
        timer = window.setTimeout(function () {
            timer = null;
            loadDevices(false);
        }, REFRESH_TIME);
    }

    // ==================== 请求与页面生命周期 ====================
    function loadDevices(firstLoad) {
        var tenantId;
        var request;

        if (!pageVisible || requesting) {
            return;
        }
        if (typeof window.AjaxRequestJSON !== "function") {
            showError(TEXT.MESSAGE.UNSUPPORTED);
            return;
        }

        requesting = true;
        if (firstLoad) {
            showStatus(TEXT.MESSAGE.LOADING, "loading");
        }

        tenantId = window.getUrlParam(window.location.search, "tenantId") || DEFAULT_TENANT_ID;
        request = new window.AjaxRequestJSON();
        request.method = REQUEST_METHOD;
        request.url = API.URL_PREFIX + encodeURIComponent(tenantId);
        request.content = "";
        request.contentType = REQUEST_CONTENT_TYPE;

        request.callback = function (response) {
            var devices;

            requesting = false;
            if (!pageVisible) {
                return;
            }

            try {
                devices = parseResponse(response);
                renderPage(devices);
                hasLoadedData = true;
                showTime();
                scheduleRefresh();
            } catch (e) {
                showError(e.message);
            }
        };

        request.error = function (xhr) {
            requesting = false;
            if (!pageVisible) {
                return;
            }
            showError(getHttpErrorMessage(xhr));
        };

        try {
            if (request.send() === false && requesting) {
                requesting = false;
                showError(TEXT.MESSAGE.REQUEST_ERROR);
            }
        } catch (e) {
            requesting = false;
            showError(TEXT.MESSAGE.REQUEST_ERROR);
        }
    }

    function init() {
        if (pageVisible) {
            return;
        }
        pageVisible = true;
        window.page_url = window.location.href;
        loadDevices(true);
    }

    function unload() {
        pageVisible = false;
        requesting = false;
        if (timer) {
            window.clearTimeout(timer);
            timer = null;
        }
    }

    // 上下键滚动设备列表，保证设备超过两排时仍可查看。
    function scrollDeviceList(direction) {
        var list = byId("deviceList");
        if (!list) {
            return;
        }
        list.scrollTop += direction * SCROLL_STEP;
    }

    // 遥控器按键处理。
    function eventHandler(eventObj) {
        if (eventObj && eventObj.code === "KEY_UP") {
            scrollDeviceList(-1);
            return true;
        }
        if (eventObj && eventObj.code === "KEY_DOWN") {
            scrollDeviceList(1);
            return true;
        }
        if (eventObj && eventObj.code === "KEY_BACK") {
            var returnUrl = window.getUrlParam(window.location.search, "return_url");
            if (typeof window.go_back === "function") {
                window.go_back(returnUrl);
            } else {
                window.history.back();
            }
            return true;
        }
        return eventObj && eventObj.args ? eventObj.args.type : false;
    }

    // 供 index.html 和 global.js 调用。
    window.init = init;
    window.unload = unload;
    window.eventHandler = eventHandler;
    window.washingPortal = {
        refresh: function () {
            loadDevices(false);
        }
    };
}(window));