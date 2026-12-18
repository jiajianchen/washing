// 简单播放器对象
var SimplePlayer = {
    mediaPlayer: null, // 播放器对象
    play_type: "", // 播放类型
    left: 0, top: 0, width: 1280, height: 720,//播放器位置信息
    play_url: "",// 播放地址
    duration: 0,//  片长
    elapsed: 0, // 当前播放点
    play_timeout_timer: null,// 播放超时
    needProgress: false,//是否需要进度信息
    progress_timer: null,// 更新进度定时器
    // 提示信息模块
    msg_divID: "error_msg_div",
    msg_ObjID: "error_msg",
    hideMsgTimer: null,
    iptvBox: check_IptvBox(),// 是否是IPTV盒子
    stvBox:check_Stv(),//是否是软终端
    // 点播记录ID
    history_id: 0,
    // 初始化
    init: function () {
        if (this.iptvBox && this.mediaPlayer == null) {
            console.log("SimplePlayer:create")
            this.mediaPlayer = new MediaPlayer();
            var self = this;
            // 播放器准备完成，开始播放事件
            MediaPlayer.onPrepared = function () {
                self.set_video_size(self.left, self.top, self.width, self.height);
                console.log("SimplePlayer:onPrepared")
                if (self.play_type == "vod") {
                    self.duration = self.get_duration();
                    if (self.progress_timer) clearTimeout(self.progress_timer);
                    if (self.needProgress) self.show_now_progress();
                }
                if (self.play_timeout_timer) clearTimeout(self.play_timeout_timer);
                self.begin_play_event();
            }
            // 播放器正常播放完成
            MediaPlayer.onCompletion = function () {
                console.log("SimplePlayer:onCompletion")
                self.end_play_event();
            }
            // 播放器发生错误，ui控制播放退出
            MediaPlayer.onError = function (what, extra) {
                if(self.stvBox == false) {
            //        XmBtn_msgBox.show("播放错误", "错误信息：what=" + what + " extra=" + extra, [{
             //           name: "OK",
              //          action: ""
              //      }]);
                }
                console.log("SimplePlayer:onError")
                self.end_play_event()
            }
        }
    },
    // 播放 {play_type:"",play_url:""...}
    play: function (options) {
        // 初始化参数
        this.play_type = typeof (options.play_type) == "undefined" ? "vod" : options.play_type;
        this.play_url = typeof (options.play_url) == "undefined" ? "" : options.play_url;
        if (this.play_url == "") {
            alert("play_url 不能为空！")
            return;
        }
        this.left = typeof (options.left) == "undefined" ? 0 : options.left;
        this.top = typeof (options.top) == "undefined" ? 0 : options.top;
        this.width = typeof (options.width) == "undefined" ? 1280 : options.width;
        this.height = typeof (options.height) == "undefined" ? 720 : options.height;
        if ($(this.msg_divID)) {
            $(this.msg_divID).style.width = (this.width - 30) + "px";
            $(this.msg_divID).style.left = (this.left + 15) + "px";
            $(this.msg_divID).style.top = (this.top + parseInt(this.height / 2) - 25) + "px";
        }
        this.needProgress = typeof (options.needProgress) == "undefined" ? false : options.needProgress;
        this.history_id = typeof (options.history_id) == "undefined" ? 0 : options.history_id;
        if (this.play_type != "vod") {
            this.needProgress = false;
            this.history_id = 0;
        }
        // 初始化播放器
        this.init();
        this.duration = 0;
        this.elapsed = 0;
        this.hide_info();
        not_screensaver = true;
        if (this.mediaPlayer != null) {
            console.log("SimplePlayer:setSingleMedia")
            this.mediaPlayer.setSingleMedia(JSON.stringify([
                {"mediaURL": this.play_url}
            ]));
            console.log("SimplePlayer:playFromStart")
            this.mediaPlayer.playFromStart();
            var self = this;
            if (this.play_timeout_timer) clearTimeout(this.play_timeout_timer);
            this.play_timeout_timer = setTimeout(function () {
                self.play_end();
            }, 15000);
        }

    },
    // 设置播放窗口的位置和大小
    set_video_size: function (left, top, width, height) {
        if (null != this.mediaPlayer) this.mediaPlayer.setVideoDisplayArea(left, top, width, height);
    },
    // 跳转到直播频道
    go_zb: function (channel_id) {

    },
    begin_play_event: function () {
        //开始播放事件，供外部定义
    },
    playing_event: function (elapsed, duration) {
        //播放事件，供外部定义
    },
    end_play_event: function (code) {
        //结束播放事件，供外部定义
    },
    // 更新播放记录(更新断点和观看时长)
    update_vod_history: function (hid, elapsed) {

    },
    close: function () {
        // 记录点播的断点
        if (this.play_type == "vod" && this.history_id > 0 && this.get_elapsed() > 0) {
            this.update_vod_history(this.history_id, this.get_elapsed());
        }
        this.play_type = "";
        not_screensaver = false;
        if (this.play_timeout_timer) clearTimeout(this.play_timeout_timer);
        this.play_timeout_timer = null;
        if (this.progress_timer) clearTimeout(this.progress_timer);
        this.progress_timer = null;
        if (this.mediaPlayer != null) {
            console.log("SimplePlayer:stop")
            this.mediaPlayer.stop();
            this.mediaPlayer = null;
        }
    },
    pause: function () {
        not_screensaver = false;
        if (this.mediaPlayer != null)
            this.mediaPlayer.pause();
    },
    resume: function () {
        not_screensaver = true;
        if (this.mediaPlayer != null)
            this.mediaPlayer.resume();
    },
    seek: function (second) {
        if (this.mediaPlayer != null)
            this.mediaPlayer.playByTime(1, parseInt(second), 1);
    },
    get_elapsed: function () {
        if (this.mediaPlayer != null)
            return parseInt(this.mediaPlayer.getCurrentPlayTime());
        else return 0;
    },
    get_duration: function () {
        if (this.mediaPlayer != null)
            return parseInt(this.mediaPlayer.getMediaDuration());
        else return 0;
    },
    set_pace: function (pace) {
        if (this.mediaPlayer != null) {
            if (pace > 0)
                this.mediaPlayer.fastForward(pace);
            else this.mediaPlayer.fastRewind(pace);
        }
    },
    show_now_progress: function () {
        var self = this;
        this.elapsed = this.get_elapsed();
        this.playing_event(this.elapsed, this.duration);
        if (this.progress_timer) clearTimeout(this.progress_timer);
        this.progress_timer = setTimeout(function () {
            self.show_now_progress();
        }, 1000);
    },
    handle_error: function (msg, timeout) {
        timeout = typeof (timeout) == "undefined" ? 0 : timeout;
        this.show_info(msg, timeout, this.left, this.top, this.width, this.height);
        this.play_end(msg);
    },
    play_end: function (code) {
        console.log("SimplePlayer:play_end")
        this.close();
        this.end_play_event(code);
    },
    show_info: function (msg, timeout, x, y, w, h) {
        var self = this;
        if (this.hideMsgTimer) clearTimeout(this.hideMsgTimer);
        timeout = typeof (timeout) == "undefined" ? 0 : timeout;
        if ($(this.msg_ObjID)) {
            $(this.msg_divID).style.width = (w - 30) + "px";
            $(this.msg_divID).style.left = (x + 15) + "px";
            $(this.msg_divID).style.top = (y + parseInt(h / 2) - 25) + "px";
            $(this.msg_ObjID).innerHTML = msg;
            if ($(this.msg_divID).style.display != "block") $(this.msg_divID).style.display = "block";
        }
        if (timeout > 0) {
            this.hideMsgTimer = setTimeout(function () {
                self.hide_info();
            }, timeout);
        }
    },
    hide_info: function () {
        if (this.hideMsgTimer) clearTimeout(this.hideMsgTimer);
        if ($(this.msg_ObjID)) {
            $(this.msg_ObjID).innerHTML = "";
            if ($(this.msg_divID).style.display != "none") $(this.msg_divID).style.display = "none";
        }
    }
};

