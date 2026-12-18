/*
 * 客房电视 - 自助洗衣房
 *
 * 接口依据：洗衣机设备状态查询接口文档(1).docx
 * 接口保持不变；页面展示按最终示意图调整为三态：
 * 空闲、运行、维护（故障和离线归入维护）。
 *
 * 运行环境：ES5 + 模板原有 AjaxRequestJSON，兼容老机顶盒浏览器。
 * 切图状态：实际切图已接入，资源名统一为英文。
 *
 * 维护提醒：
 * 修改接口、状态判断、布局或渲染逻辑时，同步更新 docs/washing-code-notes.md。
 */
(function (window) {
    "use strict";

    // ==================== 运行配置 ====================
    // 总环境开关：
    // true  = 机顶盒正式环境：真实 IP + 真实接口数据
    // false = 本地调试环境：调试域名配置 + 假数据
    var APP_CONFIG = {
        USE_DEVICE_MODE: true,

        DEBUG_BASE: "http://iptv.hengxsoft.com:7777/",
        DEVICE_BASE: "http://10.171.255.233:8084/",

        MOCK_WASHER_COUNT: 5,
        MOCK_DRYER_COUNT: 5,
        MOCK_REMAINDERS: ["18分钟", "28分钟", "45分钟", "1小时05分钟"]
    };

    var API = {
        BASE: APP_CONFIG.USE_DEVICE_MODE ? APP_CONFIG.DEVICE_BASE : APP_CONFIG.DEBUG_BASE,
        PATH: "docking/router",
        VERSION: "1.0",
        METHOD: "api.washing.list",
        APPKEY: "bend",
        FORMAT: "json"
    };

    var DEFAULT_TENANT_ID = "1794554260795695022";
    var REQUEST_METHOD = "POST";
    var REQUEST_CONTENT_TYPE = "application/x-www-form-urlencoded; charset=UTF-8";
    var ASSET_BASE = "images/washing/";
    var REFRESH_SECONDS = 60;
    var REFRESH_TIME = REFRESH_SECONDS * 1000;

    // 后续只需修改上面的 APP_CONFIG 和 API 参数。
    API.QUERY = "v=" + API.VERSION +
        "&method=" + API.METHOD +
        "&appkey=" + API.APPKEY +
        "&format=" + API.FORMAT +
        "&tenantId=";
    API.URL_PREFIX = API.BASE + API.PATH + "?" + API.QUERY;

    // 设备分组配置：修改标题、列数或新增类型时只改这里。
    var GROUPS = [
        { code: "211", title: "洗衣机", columns: 2 },
        { code: "212", title: "烘干机", columns: 2 }
    ];

    // 切图映射：按设备类型和状态选择图标、状态胶囊。
    var ASSETS = {
        "211": {
            icon: {
                idle: "washer-idle-maintenance.png",
                running: "washer-running.png",
                maintenance: "washer-idle-maintenance.png"
            },
            badge: {
                idle: "status-idle.png",
                running: "status-washer-running.png",
                maintenance: "status-maintenance.png"
            }
        },
        "212": {
            icon: {
                idle: "dryer-idle-maintenance.png",
                running: "dryer-running.png",
                maintenance: "dryer-idle-maintenance.png"
            },
            badge: {
                idle: "status-idle.png",
                running: "status-dryer-running.png",
                maintenance: "status-maintenance.png"
            }
        }
    };

    // 固定展示文案集中维护，页面逻辑只引用变量。
    var TEXT = {
        RUNNING_LABEL: {
            "211": "洗衣中",
            "212": "烘干中"
        },
        BRAND: {
            "0": "品牌未知",
            "1": "LG"
        },
        STATUS: {
            idle: { label: "空闲中", detail: "您可前往洗衣房使用" },
            running: { label: "运行中", detail: "运行计时中" },
            maintenance: { label: "维护中", detail: "设备维护中，暂不可用" }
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

    var timer = null;          // 刷新定时器
    var requesting = false;    // 是否有请求正在进行
    var pageVisible = false;   // 页面是否仍在显示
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

    // ==================== 接口数据转换 ====================
    // 页面只显示三种状态：空闲、运行、维护。
    // 离线、故障、未知状态统一归入维护。
    function getDeviceState(device) {
        var online = asText(device.online);
        var statusText = asText(device.status);
        var status = statusText === "" ? null : Number(statusText);
        var error = asText(device.error).toUpperCase();

        if (online !== "1") {
            return "maintenance";
        }
        if (status === 2 || (error && error !== "ERROR_NO")) {
            return "maintenance";
        }
        if (status === 1) {
            return "running";
        }
        if (status === 0) {
            return "idle";
        }
        return "maintenance";
    }

    // 将单个接口设备转换为页面展示对象。
    function normalizeDevice(device) {
        var typeCode = asText(device.deviceType);
        var state = getDeviceState(device);
        var deviceId = asText(device.deviceId);
        var remainder = asText(device.remainder);
        var brandValue = asText(device.brand);
        var stateLabel = TEXT.STATUS[state].label;
        var detail = TEXT.STATUS[state].detail;
        var brand;

        if (!ASSETS[typeCode]) {
            typeCode = "";
        }

        // 品牌继续保留在设备对象中，当前 HTML 暂不展示。
        brand = brandValue ? (TEXT.BRAND[brandValue] || "品牌" + brandValue) : "品牌未知";

        if (state === "running") {
            stateLabel = TEXT.RUNNING_LABEL[typeCode] || "运行中";
            detail = remainder ? "剩余运行 " + remainder : "运行计时中";
        }

        return {
            id: deviceId,
            name: asText(device.name) || deviceId || "未命名设备",
            typeCode: typeCode,
            brand: brand,
            state: state,
            stateLabel: stateLabel,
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
    // 生成单台设备行。
    function createDeviceRow(device) {
        var asset = ASSETS[device.typeCode] || ASSETS["211"];
        var iconFile = asset.icon[device.state];
        var badgeFile = asset.badge[device.state];

        return '<div class="device-row device-row--' + device.state + '" ' +
            'data-device-id="' + escapeHtml(device.id) + '">' +
            '<img class="device-row__icon" src="' + ASSET_BASE + iconFile + '" ' +
            'width="22" height="32" alt="" />' +
            '<img class="device-badge" src="' + ASSET_BASE + badgeFile + '" ' +
            'width="76" height="24" alt="' + escapeHtml(device.stateLabel) + '" />' +
            '<div class="device-row__name">' + escapeHtml(device.name) + '</div>' +
            '<div class="device-row__detail">' + escapeHtml(device.detail) + '</div>' +
            '</div>';
    }

    // 生成一个设备列表面板。
    function createLaundryPanel(title, items, idleCount, total) {
        var rows = "";
        var i;

        for (i = 0; i < items.length; i++) {
            rows += createDeviceRow(items[i]);
        }

        return '<div class="laundry-panel">' +
            '<div class="laundry-panel__header">' +
            '<div class="laundry-panel__title">' + escapeHtml(title) + '</div>' +
            '<div class="laundry-panel__count">空闲' + idleCount + '台/共' + total + '台</div>' +
            '</div>' +
            rows +
            '</div>';
    }

    // 按实际设备数量拆分到多个面板，数量为 5 时自然拆成 3 + 2。
    function splitColumns(items, columns) {
        var result = [];
        var size = Math.ceil(items.length / columns);
        var i;

        for (i = 0; i < columns; i++) {
            result.push(items.slice(i * size, i * size + size));
        }
        return result;
    }

    // 按配置中的设备类型分组并生成面板。
    function renderPage(devices) {
        var groups = {};
        var html = "";
        var i;
        var j;
        var groupConfig;
        var items;
        var idleCount;
        var columns;

        for (i = 0; i < GROUPS.length; i++) {
            groups[GROUPS[i].code] = [];
        }

        for (i = 0; i < devices.length; i++) {
            if (groups[devices[i].typeCode]) {
                groups[devices[i].typeCode].push(devices[i]);
            }
        }

        for (i = 0; i < GROUPS.length; i++) {
            groupConfig = GROUPS[i];
            items = groups[groupConfig.code];
            idleCount = 0;

            for (j = 0; j < items.length; j++) {
                if (items[j].state === "idle") {
                    idleCount += 1;
                }
            }

            columns = splitColumns(items, groupConfig.columns);
            for (j = 0; j < columns.length; j++) {
                html += createLaundryPanel(
                    groupConfig.title,
                    columns[j],
                    idleCount,
                    items.length
                );
            }
        }

        if (byId("deviceList")) {
            byId("deviceList").innerHTML = html;
        }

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

    // ==================== 请求、假数据与页面生命周期 ====================
    function randomItem(items) {
        return items[Math.floor(Math.random() * items.length)];
    }

    // 生成一条模拟设备数据，stateRoll: 0空闲、1运行、2维护。
    function createMockDevice(typeCode, index, stateRoll) {
        var isDryer = typeCode === "212";
        var name = (index + 1) + "号" + (isDryer ? "烘干机" : "洗衣机");
        var device = {
            deviceId: "MOCK-" + typeCode + "-" + (index + 1),
            name: name,
            brand: 1,
            modelNm: isDryer ? "DVH9" : "FHD1408SWP",
            deviceType: typeCode
        };

        if (stateRoll === 0) {
            device.status = 0;
            device.remainder = null;
            device.online = 1;
            device.error = "ERROR_NO";
        } else if (stateRoll === 1) {
            device.status = 1;
            device.remainder = randomItem(APP_CONFIG.MOCK_REMAINDERS);
            device.online = 1;
            device.error = "ERROR_NO";
        } else if (Math.random() < 0.5) {
            // 离线也归入维护，故意保留其他状态值用于验证优先级。
            device.status = 1;
            device.remainder = "28分钟";
            device.online = 0;
            device.error = "ERROR_NO";
        } else {
            // 故障也归入维护。
            device.status = 2;
            device.remainder = null;
            device.online = 1;
            device.error = "E01";
        }
        return device;
    }

    // 随机打散起始状态，保证每组 5 台都能覆盖空闲、运行、维护。
    function createMockResponse() {
        var list = [];
        var washerOffset = Math.floor(Math.random() * 3);
        var dryerOffset = Math.floor(Math.random() * 3);
        var i;

        for (i = 0; i < APP_CONFIG.MOCK_WASHER_COUNT; i++) {
            list.push(createMockDevice("211", i, (i + washerOffset) % 3));
        }
        for (i = 0; i < APP_CONFIG.MOCK_DRYER_COUNT; i++) {
            list.push(createMockDevice("212", i, (i + dryerOffset) % 3));
        }

        return {
            reasonCode: 0,
            reasonMessage: "mock",
            deviceList: list
        };
    }

    // 真实接口和模拟数据共用同一套响应处理、渲染和刷新逻辑。
    function handleResponse(response) {
        var devices;

        requesting = false;
        if (!pageVisible) {
            return;
        }

        try {
            devices = parseResponse(response);
            renderPage(devices);
            hasLoadedData = true;
            scheduleRefresh();
        } catch (e) {
            showError(e.message);
        }
    }

    function loadDevices(firstLoad) {
        var tenantId;
        var request;

        if (!pageVisible || requesting) {
            return;
        }

        if (!APP_CONFIG.USE_DEVICE_MODE) {
            requesting = true;
            if (firstLoad) {
                showStatus(TEXT.MESSAGE.LOADING, "loading");
            }
            window.setTimeout(function () {
                handleResponse(createMockResponse());
            }, 150);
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
            handleResponse(response);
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

    // 遥控器返回键。
    function eventHandler(eventObj) {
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

    // 供 washing.html 和 global.js 调用。
    window.init = init;
    window.unload = unload;
    window.eventHandler = eventHandler;
    window.washingPortal = {
        refresh: function () {
            loadDevices(false);
        }
    };
}(window));