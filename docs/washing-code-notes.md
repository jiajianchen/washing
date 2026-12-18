# 客房电视自助洗衣房代码说明

> 维护约定：修改 `scripts/washing.js` 的接口、状态判断、错误处理、刷新逻辑或页面渲染时，需要同步更新本文档。

## 当前阶段说明

- 接口：使用实际洗衣机设备状态查询接口，接口配置和请求方式保持不变。
- UI：已按最终示意图调整为上方实景横幅、下方 4 个蓝色信息面板。
- 设备数量：按接口实际返回数量统计；当前业务为洗衣机 5 台、烘干机 5 台，因此每类自然拆成 3 台 + 2 台两列。
- 展示状态：只显示“空闲”“运行”“维护”三种；故障和离线统一归入维护。
- 切图：已提供并接入；中文文件名已统一改为英文，背景图、设备图标和状态胶囊均使用实际切图。

## 文档一致性核对

当前实现已按接口文档和最终示意图核对以下内容：

- 请求方式：`POST`，业务参数通过 URL Query 传递，使用 `application/x-www-form-urlencoded; charset=UTF-8`。
- 公共参数：`v=1.0`、`method=api.washing.list`、`appkey=bend`、`format=json`。
- 业务参数：`tenantId` 必填，支持 URL 参数覆盖默认酒店 ID。
- 成功响应：以 `reasonCode=0` 为成功，不只看 HTTP 状态。
- 空数据：`deviceList=null` 或空数组按正常空态处理。
- 原始设备状态：`0` 空闲、`1` 工作中、`2` 故障。
- 页面展示状态：只展示空闲、运行、维护三种；故障和离线统一归入维护。
- 在线优先：`online=0` 或不等于 `1` 时归入维护。
- 故障判断：`status=2` 或 `error != ERROR_NO` 归入维护。
- 剩余时间：`remainder` 有值时展示；运行中没有时显示“运行计时中”。
- 设备类型：`211` 洗衣机、`212` 烘干机。
- 设备品牌：`1` 显示 LG，`0` 显示品牌未知，其他新值保留为“品牌N”；当前只在数据层保留，HTML 不展示。
- 业务错误：覆盖 `reasonCode` 23、27、28、32。
- 未知字段：忽略，不因新增字段导致解析失败。
- 刷新频率：每 60 秒刷新一次，满足文档建议的 30 秒以上间隔。
- 页面退出：停止后续刷新定时器。

---

## 文件职责

| 文件 | 作用 |
| --- | --- |
| `washing.html` | 页面结构、脚本引用、页面初始化入口 |
| `scripts/washing.js` | 洗衣房业务逻辑：请求、状态判断、渲染、错误处理、定时刷新 |
| `scripts/ajax.js` | 老项目公共请求模板，保持原样，不做业务修改 |
| `scripts/global.js` | 老项目公共工具和遥控器按键分发，保持原样 |
| `styles/washing.css` | 最终示意图样式、面板坐标、文字规范和切图布局 |
| `images/washing/` | 顶部背景、设备图标和状态胶囊切图 |

页面只查询和展示设备状态，不控制设备，也不包含下单、支付等功能。

---

## 接口配置

接口地址和数据来源由顶部同一个总环境开关 `APP_CONFIG.USE_DEVICE_MODE` 控制：

```javascript
var APP_CONFIG = {
    // true  = 机顶盒正式环境：真实 IP + 真实接口数据
    // false = 本地调试环境：调试域名配置 + 假数据
    USE_DEVICE_MODE: false,

    DEBUG_BASE: "http://iptv.hengxsoft.com:7777/",
    DEVICE_BASE: "http://10.171.255.233:8084/",

    MOCK_WASHER_COUNT: 5,
    MOCK_DRYER_COUNT: 5,
    MOCK_REMAINDERS: ["18分钟", "28分钟", "45分钟", "1小时05分钟"]
};
```

- `USE_DEVICE_MODE: true`：机顶盒正式模式，固定使用真实 IP `http://10.171.255.233:8084/` 和真实接口数据。
- `USE_DEVICE_MODE: false`：本地调试模式，使用本机假数据，不请求真实接口；`DEBUG_BASE` 保留为本地调试域名的配置位置。

其他接口参数：
- 请求方式：`POST`
- 当前参数：`v=1.0&method=api.washing.list&appkey=bend&format=json&tenantId=<酒店站点ID>`
- 默认 `tenantId`：`1794554260795695022`
- URL 带有 `tenantId` 时优先使用 URL 参数。
- `API` 对象集中保存 `VERSION/METHOD/APPKEY/FORMAT`，自动生成 `API.QUERY` 和 `API.URL_PREFIX`，请求时只追加动态 `tenantId`。
- 复用模板原有的 `AjaxRequestJSON`。
- 页面进入时请求一次，之后每 60 秒刷新一次。
- 页面退出时停止后续定时刷新。

---

## 六项联调注意事项核对

| 文档要求 | 当前实现 | 状态 |
| --- | --- | --- |
| `reasonCode=0` 且 `deviceList=null` 按正常空态处理 | `deviceList` 为 `null`、缺失或空数组时保留 4 个空面板，并显示“暂无设备信息” | 已完成 |
| 进入页面请求一次，停留期间 1-3 分钟刷新一次 | 进入时请求一次，之后每 60 秒刷新一次 | 已完成 |
| `online=0` 时以在线状态优先判断 | 先判断 `online`，`online` 不等于 `1` 时归入维护状态 | 已完成 |
| 后续新增字段不能导致解析失败 | 只读取页面需要的字段，未知字段全部忽略 | 已完成 |
| 请求和响应使用 UTF-8 | 页面声明 UTF-8；请求声明 `charset=UTF-8`；平台响应按 UTF-8 返回，中文测试正常 | 已完成 |
| 轮询间隔不低于 30 秒 | 当前轮询间隔为 60 秒 | 已完成 |

说明：响应编码最终取决于平台返回的 `Content-Type` 字符集声明。当前页面不主动转码，平台按文档返回 UTF-8 即可正常展示。

---

## 主流程

```text
页面加载
  -> init()
  -> loadDevices(true)
  -> AjaxRequestJSON 发起 POST 请求
  -> 成功：
       parseResponse() 校验 reasonCode 和 deviceList
       normalizeDevice() 转换单台设备和三态
       renderPage() 渲染 4 个信息面板
       scheduleRefresh() 安排 60 秒后刷新
  -> 失败：
       getHttpErrorMessage() / showError()
       显示错误或保留旧数据
       scheduleRefresh()
```

---

## 函数说明

### 通用工具

| 函数 | 说明 |
| --- | --- |
| `byId(id)` | 根据 id 获取页面元素 |
| `asText(value)` | 将接口字段转换为去掉首尾空格的字符串 |
| `escapeHtml(value)` | 转义设备名称等动态文字，避免破坏 HTML |
| `showStatus(message, type)` | 显示或隐藏加载、空数据、警告、错误提示 |

### 状态判断

`getDeviceState(device)` 只返回三种页面状态：

| 判断条件 | 页面状态 | 展示文案 |
| --- | --- | --- |
| `online` 不是 `1` | `maintenance` | 维护中 |
| `status=2` 或 `error != ERROR_NO` | `maintenance` | 维护中 |
| `status=1` | `running` | 洗衣机显示“洗衣中”，烘干机显示“烘干中” |
| `status=0` | `idle` | 空闲中 |
| 其他值 | `maintenance` | 维护中 |

说明：

- 离线设备归入“维护中”，不再单独显示离线。
- 故障设备归入“维护中”，不再单独显示故障。
- `online=0` 时即使接口仍返回其他状态，也按维护展示。
- `status=1` 且 `remainder` 有值时，辅助文案显示“剩余运行 xxx”。
- `status=1` 且 `remainder` 为空时，辅助文案显示“运行计时中”。
- 空闲设备辅助文案显示“您可前往洗衣房使用”。
- 维护设备辅助文案显示“设备维护中，暂不可用”。

### 响应处理

`parseResponse(response)` 的检查顺序：

1. 响应必须是对象。
2. `reasonCode` 必须为 `0`。
3. `deviceList=null` 或缺少时，按空列表处理。
4. `deviceList` 不是数组时，提示“设备信息格式异常”。
5. 忽略空设备项和未知字段。
6. 逐台转换为页面设备对象。

页面实际使用的接口字段：

| 接口字段 | 页面用途 |
| --- | --- |
| `deviceId` | 设备唯一标识、名称缺省值 |
| `name` | 设备名称 |
| `deviceType` | `211` 洗衣机、`212` 烘干机 |
| `status` | 判断空闲/运行/维护 |
| `remainder` | 运行剩余时间文案 |
| `online` | 离线判断，离线归入维护 |
| `error` | 故障判断，非 `ERROR_NO` 归入维护 |
| `brand` | 解析并保留在设备对象中，当前 HTML 不展示 |

`brand` 的映射规则：`0` 为“品牌未知”，`1` 为“LG”，其他未知品牌值保留为“品牌N”。当前页面只在 `normalizeDevice()` 中保留品牌结果，不在 HTML 中输出。`modelNm` 等其他字段当前不展示，直接忽略。

### 页面渲染

| 函数 | 说明 |
| --- | --- |
| `normalizeDevice(device)` | 转换单台设备的名称、类型、三态文案和剩余时间 |
| `createDeviceRow(device)` | 生成单台设备行 |
| `createLaundryPanel(...)` | 生成一个设备列表面板 |
| `splitColumns(items, columns)` | 按实际数量将一类设备均衡拆分到指定列数 |
| `renderPage(devices)` | 按 `GROUPS` 配置和设备实际数量拆分并渲染面板 |

渲染规则：

- 设备总数不写死，按接口实际返回的 `deviceType` 分组统计。
- 每类设备按照 `GROUPS[].columns` 配置均衡拆分；当前配置为 2 列，5 台自然拆成 3 + 2。
- 少于 10 台时按实际数量动态拆分，例如 3 台拆成 2 + 1、2 台拆成 1 + 1。
- 面板标题、列数和设备类型分组集中在 `GROUPS` 中维护。
- 面板右上角显示“空闲X台/共Y台”，Y 是该类型接口实际返回数量。
- 空闲数量按对应设备类型中的 `idle` 数量统计。

### 错误处理

| 函数 | 说明 |
| --- | --- |
| `getHttpErrorMessage(xhr)` | 将网络错误和 HTTP 状态码转换为提示文案 |
| `showError(message)` | 处理请求失败；有旧数据时保留旧数据 |

| 场景 | 页面提示 |
| --- | --- |
| HTTP 状态为 `0` | 网络连接异常，请检查网络后重试 |
| HTTP `404` | 设备查询服务暂不可用，请稍后重试 |
| HTTP `5xx` | 设备服务暂时不可用，请稍后重试 |
| `reasonCode=23` | 设备服务配置异常，请联系酒店服务台 |
| `reasonCode=27` | 设备查询服务暂不可用，请稍后重试 |
| `reasonCode=28` | 设备查询服务版本不匹配，请联系酒店服务台 |
| `reasonCode=32` | 酒店设备参数缺失，请联系酒店服务台 |
| `deviceList` 类型错误 | 设备信息格式异常，请稍后重试 |

刷新失败时：

- 已经成功获取过数据：保留现有 4 个面板，只显示“正在显示上次结果”的警告。
- 首次加载就失败：清空面板并显示具体错误。
- 无论成功还是失败，都会在 60 秒后再次刷新。

### 请求与生命周期

| 函数 | 说明 |
| --- | --- |
| `loadDevices(firstLoad)` | 发起设备查询请求 |
| `scheduleRefresh()` | 安排 60 秒后的下一次刷新 |
| `init()` | 页面加载时启动第一次请求 |
| `unload()` | 页面退出时停止后续定时刷新 |
| `eventHandler(eventObj)` | 处理遥控器返回键 |

`loadDevices()` 的防护：

- 页面退出后不再发起请求。
- 上一次请求未结束时，不重复发送。
- `AjaxRequestJSON` 不存在时显示“不支持设备查询”。
- 请求发送失败或抛出异常时显示统一错误提示。

返回键优先使用模板的 `go_back()`，没有时回退到浏览器历史记录；`KEY_BACK` 已处理时返回 `0`，其他按键返回 `2`，与老模板按键约定保持一致。

---

## 页面布局

- 页面固定为 `1280 × 720`，整体不能出现滚动条。
- 页面背景：`images/washing/laundry-bg-with-panels.png`，尺寸 `1280 × 720`，包含顶部实景和 4 个蓝色面板底块。
- 面板内容层：`left=35px`、`top=452px`、宽 `1228px`、高 `251px`；每个面板宽 `291px`、高 `251px`、右间距 `16px`、左右内边距 `9px`。
- 面板标题（洗衣机/烘干机）：`left=62px`、`top=468px`（第一个面板），宽约 `60px`、高 `29px`，`20px / 29px`。
- 面板统计（空闲X台/共Y台）：`left=204px`、`top=470px`（第一个面板），宽 `98px`、高 `22px`，`15px / 22px`。
- 设备行：宽 `273px`、高 `56px`、圆角 `12px`、`left=44px`；第一列三行位置为 `top=507 / 570 / 633`，行间距 `7px`。
- 设备小图标：`22×32px` 透明 PNG，行内 `left=18px`、`top=12px`；第一行页面坐标为 `left=62px`、`top=519px`。
- 设备名称：行内 `left=49px`、`top=7px`，第一行页面坐标为 `left=93px`、`top=514px`，高度 `22px`，宽度按文字自适应。
- 辅助说明：行内 `left=49px`、`top=32px`，第一行页面坐标为 `left=93px`、`top=539px`，高度 `14px`，宽度按文字自适应。
- 四个面板使用相同相对偏移，自动对应各自的背景底块。
- 面板使用普通 `inline-block` 布局，不使用 flex、grid。
- 设备数量按接口实际返回动态计算，不写死 5+5；当前 5 台会自然拆分到两列。
- 当前设备全部在固定面板内展示，不需要分页或上下键滚动。

### 页面结构示例

```html
<div class="laundry-panel">
    <div class="laundry-panel__header">
        <div class="laundry-panel__title">洗衣机</div>
        <div class="laundry-panel__count">空闲2台/共5台</div>
    </div>
    <div class="device-row device-row--idle">
        <img class="device-row__icon" src="images/washing/washer-idle-maintenance.png" width="22" height="32" alt="">
        <img class="device-badge" src="images/washing/status-idle.png" width="76" height="24" alt="空闲中">
        <div class="device-row__name">1号洗衣机</div>
        <div class="device-row__detail">您可前往洗衣房使用</div>
    </div>
</div>
```

后续 UI 再调整时，主要修改 `renderPage()` 生成的 HTML 结构、`styles/washing.css` 和切图映射；接口字段处理和状态判断保持不变。

### 切图资源与映射

| 英文文件 | 用途 |
| --- | --- |
| `images/washing/laundry-bg-with-panels.png` | 整页背景，包含顶部实景和 4 个蓝色面板底块 |
| `images/washing/laundry-bg-empty.png` | 备用空白背景，当前页面未使用 |
| `images/washing/washer-idle-maintenance.png` | 洗衣机空闲/维护图标 |
| `images/washing/washer-running.png` | 洗衣机运行图标 |
| `images/washing/dryer-idle-maintenance.png` | 烘干机空闲/维护图标 |
| `images/washing/dryer-running.png` | 烘干机运行图标 |
| `images/washing/status-idle.png` | 空闲状态胶囊 |
| `images/washing/status-washer-running.png` | 洗衣中状态胶囊 |
| `images/washing/status-dryer-running.png` | 烘干中状态胶囊 |
| `images/washing/status-maintenance.png` | 维护中状态胶囊 |

图标和状态胶囊由 `washing.js` 的 `createDeviceRow()` 按设备类型和状态自动选择，资源前缀集中在 `ASSET_BASE`。


### 灵活配置

`washing.js` 顶部集中维护两组配置：

```javascript
// 设备分组：标题、类型和列数可调整
var GROUPS = [
    { code: "211", title: "洗衣机", columns: 2 },
    { code: "212", title: "烘干机", columns: 2 }
];

// 切图映射：按设备类型和状态选择图标与状态胶囊
var ASSETS = {
    "211": { icon: {}, badge: {} },
    "212": { icon: {}, badge: {} }
};
```

设备总数不写死；接口返回多少台，就按实际数量统计和拆分。当前 `columns: 2` 表示每类固定拆成两列；接口返回数量不足时，空列仍保留为空白面板。后续如果布局调整，只改 `columns` 即可。

### 假数据调试

`scripts/washing.js` 顶部提供假数据开关：

假数据由顶部总开关自动控制，不再单独设置第二个开关：

```javascript
USE_DEVICE_MODE: false, // false：本地假数据；true：机顶盒真实接口
MOCK_WASHER_COUNT: 5,
MOCK_DRYER_COUNT: 5,
MOCK_REMAINDERS: ["18分钟", "28分钟", "45分钟", "1小时05分钟"]
```

使用方式：

1. 本地调试：保持 `APP_CONFIG.USE_DEVICE_MODE` 为 `false`，刷新页面即生成假数据。
2. 此时不会请求真实接口，页面直接生成 5 台洗衣机和 5 台烘干机。
3. 每次进入页面以及每次 60 秒刷新都会重新随机生成状态，方便观察刷新效果。
4. 每组设备都会包含空闲、运行、维护三种状态；其中维护包含离线和故障两种情况。
5. 运行设备的剩余时间从 `APP_CONFIG.MOCK_REMAINDERS` 中随机取值。
6. 部署到机顶盒前，把 `USE_DEVICE_MODE` 改为 `true`，页面会同时切到机顶盒真实 IP 和真实接口数据。

假数据相关函数：

| 函数 | 说明 |
| --- | --- |
| `randomItem(items)` | 从数组中随机取一个值 |
| `createMockDevice(typeCode, index, stateRoll)` | 生成单台模拟设备 |
| `createMockResponse()` | 生成 5 台洗衣机和 5 台烘干机的模拟响应 |
| `handleResponse(response)` | 真实接口和假数据共用的响应处理入口 |
### 文字样式规范

字体优先使用 `Noto Sans SC`，缺失时回退到 `Microsoft YaHei`、`SimHei`、`Arial`。

| 位置 | 字重 | 字号 | 行高 | 字间距 | 对齐 |
| --- | --- | --- | --- | --- | --- |
| 面板标题（洗衣机/烘干机） | SemiBold 600 | 20px | 29px | 0 | 左对齐 |
| 面板统计（空闲X台/共Y台） | Medium 500 | 15px | 22px | 0 | 左对齐 |
| 设备名称（1号洗衣机） | Medium 500 | 15px | 22px | 0 | 左对齐 |
| 辅助说明 | Regular 400 | 10px | 14px | 0 | 左对齐 |

说明：当前未引入外部字体文件，页面按本机字体名称调用 Noto Sans SC。若目标机顶盒未预装该字体，需要后续提供并打包 Noto Sans SC 字体文件，才能保证完全一致的字形。

---

## 机顶盒兼容说明

- 仅使用 ES5 语法。
- 不使用 `let`、`const`、箭头函数、模板字符串。
- 不使用 `Promise`、`fetch`。
- 不使用 `classList`、`addEventListener`、`Array.forEach` 等增强接口。
- 请求继续使用模板原有的 `AjaxRequestJSON`。
- DOM 使用 `getElementById`、`innerHTML` 等基础接口。
- 页面结构避免 flex、grid，使用 `inline-block`、`float` 和块级布局。
- 遥控器只处理返回键 `KEY_BACK`。

最终仍需在目标机顶盒上确认：

1. 接口跨域是否正常。
2. 中文显示是否无乱码。
3. 遥控器返回键是否正常。
4. 长时间停留时 60 秒刷新是否稳定。
5. 切图字体、图标和背景在实际电视上的显示效果。

---

## 当前验证情况

已通过浏览器模拟接口验证 5+5、3+2 等不同设备数量场景：

- 4 个面板正常生成。
- 5 台设备按 3 + 2 分列；不足 10 台时按实际数量动态拆列。
- 每类设备显示“空闲X台/共Y台”，Y 与实际返回数量一致。
- 只出现空闲、运行、维护三种状态。
- 离线归入维护。
- 故障归入维护。
- 运行设备显示剩余时间，缺省显示“运行计时中”。
- 空闲设备显示“您可前往洗衣房使用”。
- 维护设备显示“设备维护中，暂不可用”。
- `deviceList=null` 显示 4 个空面板和空态提示。
- 业务错误 `reasonCode=23` 正常提示。
- 刷新失败时保留已有面板。
- `deviceList` 类型错误正常提示“设备信息格式异常”。
- HTTP `503` 正常提示“设备服务暂时不可用”。
- 页面无 JavaScript 运行错误。
- 面板、行、图标、标题、统计、名称和辅助说明坐标已按设计稿实测。
- 页面总高度固定 720，面板和文字不溢出。
- 假数据模式不调用真实接口，可生成 5 台洗衣机 + 5 台烘干机并覆盖三态。

当前自动化测试为 17 项业务/切图断言全部通过，并完成 3+2 灵活数量测试、10 行坐标检查和字体参数检查。

---

## 维护原则

1. 接口请求统一放在 `loadDevices()`。
2. 三态判断统一放在 `getDeviceState()`。
3. 响应校验放在 `parseResponse()`，单台设备转换放在 `normalizeDevice()`。
4. DOM 渲染统一放在 `renderPage()` 及面板、设备行辅助函数中。
5. 页面提示统一使用 `showStatus()`。
6. 错误处理统一使用 `showError()`。
7. 定时刷新统一使用 `scheduleRefresh()`。
8. 不修改公共 `ajax.js`。
9. 修改 `washing.js` 的业务逻辑或布局时同步更新本文档。