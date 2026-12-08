# 客房电视自助洗衣房代码说明

> 维护约定：修改 `scripts/washing.js` 的接口、状态判断、错误处理、刷新逻辑或页面渲染时，需要同步更新本文档。

## 当前阶段说明

- 接口：使用实际洗衣机设备状态查询接口，当前已完成请求、状态转换和错误处理。
- UI：尚未提供最终设计稿，当前页面结构、设备卡片和样式只是模板占位，用于接口联调。
- 当前 UI 不作为最终视觉验收依据；UI 定稿后主要替换 `renderPage()` 中的 HTML 结构和 `styles/index.css`。
- 接口字段、状态优先级、空数据处理、业务错误处理和 60 秒刷新逻辑保持不变。

## 文档一致性核对

当前实现已按接口文档核对以下内容：

- 请求方式：`POST`，业务参数通过 URL Query 传递，使用 `application/x-www-form-urlencoded; charset=UTF-8`。
- 公共参数：`v=1.0`、`method=api.washing.list`、`appkey=bend`、`format=json`。
- 业务参数：`tenantId` 必填，支持 URL 参数覆盖默认酒店 ID。
- 成功响应：以 `reasonCode=0` 为成功，不只看 HTTP 状态。
- 空数据：`deviceList=null` 或空数组按正常空态处理。
- 设备状态：`0` 空闲、`1` 工作中、`2` 故障。
- 在线优先：`online=0` 时优先按离线展示。
- 故障判断：`status=2` 或 `error != ERROR_NO`。
- 剩余时间：`remainder` 有值时展示；运行中没有时显示“计时中”。
- 设备类型：`211` 洗衣机、`212` 烘干机。
- 设备品牌：`1` 显示 LG，`0` 显示品牌未知，其他新值保留为“品牌N”。
- 业务错误：覆盖 `reasonCode` 23、27、28、32。
- 未知字段：忽略，不因新增字段导致解析失败。
- 刷新频率：每 60 秒刷新一次，满足文档建议的 30 秒以上间隔。
- 页面退出：停止后续刷新定时器。

---

## 六项联调注意事项核对

| 文档要求 | 当前实现 | 状态 |
| --- | --- | --- |
| `reasonCode=0` 且 `deviceList=null` 按正常空态处理 | `deviceList` 为 `null`、缺失或空数组时显示“暂无设备信息” | 已完成 |
| 进入页面请求一次，停留期间 1-3 分钟刷新一次 | 进入时请求一次，之后每 60 秒刷新一次 | 已完成 |
| `online=0` 时以在线状态优先判断 | 先判断 `online`，为 `0` 时直接按离线展示 | 已完成 |
| 后续新增字段不能导致解析失败 | 只读取文档内字段，未知字段全部忽略 | 已完成 |
| 请求和响应使用 UTF-8 | 页面声明 UTF-8；请求声明 `charset=UTF-8`；响应由平台按 UTF-8 返回，中文测试正常 | 已完成 |
| 轮询间隔不低于 30 秒 | 当前轮询间隔为 60 秒 | 已完成 |

说明：响应编码最终取决于平台返回的 `Content-Type` 字符集声明。当前页面不主动转码，平台按文档返回 UTF-8 即可正常展示。

---

## 1. 文件职责

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面结构、脚本引用、页面初始化入口 |
| `scripts/washing.js` | 洗衣房业务逻辑：请求、状态判断、渲染、错误处理、定时刷新 |
| `scripts/ajax.js` | 老项目公共请求模板，保持原样，不做业务修改 |
| `scripts/global.js` | 老项目公共工具和遥控器按键分发，保持原样 |
| `styles/index.css` | 当前占位页面样式，后续 UI 到位后替换 |

页面只查询和展示设备状态，不控制设备，也不包含下单、支付等功能。

## 2. 接口配置

- 接口地址：`http://iptv.hengxsoft.com:7777/docking/router`
- 请求方式：`POST`
- 当前参数：`v=1.0&method=api.washing.list&appkey=bend&format=json&tenantId=<酒店站点ID>`
- 默认 `tenantId`：`1794554260795695022`
- URL 带有 `tenantId` 时优先使用 URL 参数。
- `API` 对象集中保存 `VERSION/METHOD/APPKEY/FORMAT`，自动生成 `API.QUERY` 和 `API.URL_PREFIX`，请求时只追加动态 `tenantId`。
- 复用模板原有的 `AjaxRequestJSON`。
- 页面进入时请求一次，之后每 60 秒刷新一次。
- 页面退出时停止后续定时刷新。

## 3. 主流程

```text
页面加载
  -> init()
  -> loadDevices(true)
  -> AjaxRequestJSON 发起 POST 请求
  -> 成功：renderResponse()
       -> 校验 reasonCode
       -> 校验并转换 deviceList
       -> 渲染设备卡片和汇总
       -> showTime()
       -> scheduleRefresh()
  -> 失败：errorMessage() / showError()
       -> 显示错误或保留旧数据
       -> scheduleRefresh()
  -> 60 秒后：loadDevices(false)
```

核心函数只有两个：

- `loadDevices()`：负责发起请求。
- `renderResponse()`：负责校验响应、转换字段和渲染页面。

## 4. 函数说明

### 4.1 通用工具

| 函数 | 说明 |
| --- | --- |
| `byId(id)` | 根据 id 获取页面元素 |
| `str(value)` | 将接口字段转换为去掉首尾空格的字符串 |
| `escapeHtml(value)` | 转义设备名称等动态文字，避免破坏 HTML |
| `showStatus(message, type)` | 显示或隐藏加载、空数据、警告、错误提示 |
| `showTime()` | 显示最近一次成功获取数据的时间 |

### 4.2 状态判断

`getDeviceState(device)` 根据 `online`、`status`、`error` 计算设备最终展示状态。

状态优先级严格按照接口文档：

| 判断条件 | 页面状态 |
| --- | --- |
| `online=0` | 离线，暂不可用 |
| `online` 不是 `1` | 状态未知 |
| `status=2` 或 `error != ERROR_NO` | 故障，待检修 |
| `status=1` | 运行中 |
| `status=0` | 空闲，可使用 |
| 其他值 | 状态未知 |

补充规则：

- `status=1` 且 `remainder` 有值时，显示“剩余 xxx”。
- `status=1` 且 `remainder` 为空时，显示“计时中”。
- `status` 缺失或为空时显示“状态未知”，不会误判为空闲。
- `online=0` 优先于其他状态。

### 4.3 响应处理与渲染

`parseResponse(response)` 的检查顺序：

1. 响应必须是对象。
2. `reasonCode` 必须为 `0`。
3. `deviceList=null` 或缺少该字段时，按空列表处理。
4. `deviceList` 不是数组时，提示“设备信息格式异常”。
5. 忽略空设备项和未知字段。
6. 逐台生成设备名称、类型、品牌、型号、编号、状态和剩余时间。
7. 统计空闲、运行中、故障、离线、未知数量。
8. 没有设备时显示“暂无设备信息”。

字段映射：

| 接口字段 | 页面用途 |
| --- | --- |
| `deviceId` | 设备编号 |
| `name` | 设备名称 |
| `deviceType` | `211` 洗衣机、`212` 烘干机 |
| `brand` | `1` 显示 LG，`0` 显示品牌未知，其他值显示为“品牌N” |
| `modelNm` | 设备型号 |
| `status` | 空闲、运行中、故障 |
| `remainder` | 运行剩余时间文案 |
| `online` | 在线/离线判断 |
| `error` | 故障判断，`ERROR_NO` 表示无故障 |

### 4.4 错误处理

| 函数 | 说明 |
| --- | --- |
| `errorMessage(xhr)` | 将网络错误和 HTTP 状态码转换为提示文案 |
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

- 之前成功获取过数据：保留旧列表，显示“更新失败，正在显示上次结果”。
- 之前没有成功数据：清空列表并显示具体错误。
- 无论成功还是失败，都会在 60 秒后再次刷新。

### 4.5 请求与刷新

| 函数 | 说明 |
| --- | --- |
| `loadDevices(firstLoad)` | 发起设备查询请求 |
| `scheduleRefresh()` | 安排 60 秒后的下一次刷新 |

`loadDevices()` 的防护：

- 页面退出后不再发起请求。
- 上一次请求未结束时，不重复发送。
- `AjaxRequestJSON` 不存在时显示“不支持设备查询”。
- 请求发送失败或抛出异常时显示统一错误提示。

### 4.6 页面生命周期

| 函数 | 说明 |
| --- | --- |
| `init()` | 页面加载时启动第一次请求 |
| `unload()` | 页面退出时停止定时刷新 |
| `scrollDeviceList(direction)` | 设备超过两排时，用遥控器上下键滚动列表 |\n| `eventHandler(eventObj)` | 处理遥控器上下键和返回键 |

返回键优先使用模板的 `go_back()`，没有时回退到浏览器历史记录。

## 5. UI 替换点

当前设备卡片结构：

```html
<div class="device-card device-card--idle" data-state="idle">
    <div class="device-card__top">
        <div class="device-card__name">3楼洗衣机01</div>
        <div class="device-card__state">空闲</div>
    </div>
    <div class="device-card__meta">洗衣机 · LG · FHD1408SWP</div>
    <div class="device-card__id">设备编号：LG-WM-0001</div>
    <div class="device-card__status">可使用</div>
</div>
```

后续 UI 到位后主要修改：

- `renderPage()` 中的 HTML 结构。
- `styles/index.css` 中的卡片样式。
- 保持接口字段处理和状态判断不变。

## 布局与遥控器操作

- 页面固定为 `1280 × 720`，不使用绝对定位，内容按普通文档流布局。
- `body` 和主容器都限制在 `1280 × 720` 内，主容器使用 `box-sizing: border-box`。
- 设备区一行显示 5 台，两行共可完整显示 10 台设备。
- 设备超过 10 台时进入列表滚动区，遥控器 `KEY_UP` / `KEY_DOWN` 每次滚动一行。
- 列表滚动只发生在 `#deviceList` 内部，不会导致整个电视页面上下移动。

---

## 6. 机顶盒兼容说明

- 仅使用 ES5 语法。
- 不使用 `let`、`const`、箭头函数、模板字符串。
- 不使用 `Promise`、`fetch`。
- 不使用 `classList`、`addEventListener`、`Array.forEach` 等增强接口。
- 请求继续使用模板原有的 `AjaxRequestJSON`。
- DOM 使用 `getElementById`、`innerHTML` 等基础接口。
- 页面结构避免 flex、grid，使用简单块级布局。

最终仍需在目标机顶盒上确认：

1. 接口跨域是否正常。
2. 中文显示是否无乱码。
3. 遥控器返回键是否正常。
4. 长时间停留时 60 秒刷新是否稳定。

## 7. 当前验证情况

已通过浏览器模拟接口测试：

- 正常设备列表。
- 洗衣机和烘干机混合展示。
- 离线、故障、运行中、空闲、未知状态。
- `remainder` 有值和无值。
- `deviceList=null`。
- 业务错误 `reasonCode=23`。
- `deviceList` 类型错误。
- 刷新失败保留旧数据。
- HTTP `503`。
- 页面无 JavaScript 运行错误。

当前业务测试 10 项、布局测试 6 项全部通过。

## 8. 维护原则

1. 接口请求统一放在 `loadDevices()`。
2. 状态判断统一放在 `getDeviceState()`。
3. 响应校验放在 `parseResponse()`，DOM 渲染放在 `renderPage()`。
4. 页面提示统一使用 `showStatus()`。
5. 错误处理统一使用 `showError()`。
6. 定时刷新统一使用 `scheduleRefresh()`。
7. 不修改公共 `ajax.js`。
8. 修改 `washing.js` 的业务逻辑时同步更新本文档。