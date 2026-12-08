function $(__id) {
	return document.getElementById(__id);
}

var moveObj = null;

function initMoveObj() {
	moveObj = $("focus");
}

function setMoveObjStyle(width, height, left, top) {
	if(moveObj.style.display = "none") moveObj.style.display = "block";
	if(moveObj.style.width != width + "px") moveObj.style.width = width + "px";
	if(moveObj.style.height != height + "px") moveObj.style.height = height + "px";
	if(moveObj.style.left != left + "px") moveObj.style.left = left + "px";
	if(moveObj.style.top != top + "px") moveObj.style.top = top + "px";
}

String.prototype.startWith = function(str) {
	if(str == null || str == "" || this.length == 0 ||
		str.length > this.length)
		return false;
	if(this.substr(0, str.length) == str)
		return true;
	else
		return false;
	return true;
}
var util = {
	date: {
		//格式化时间
		format: function(d, formatter) {
			if(!formatter || formatter == "") {
				formatter = "yyyy-MM-dd";
			}
			var weekdays = {
				chi: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
				eng: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
			};
			var year = d.getFullYear().toString();
			var month = (d.getMonth() + 1).toString();
			var date = d.getDate().toString();
			var day = d.getDay();
			var hour = d.getHours().toString();
			var minute = d.getMinutes().toString();
			var second = d.getSeconds().toString();

			var yearMarker = formatter.replace(/[^y|Y]/g, '');
			if(yearMarker.length == 2) {
				year = year.substring(2, 4);
			} else if(yearMarker.length == 0) {
				year = "";
			}

			var monthMarker = formatter.replace(/[^M]/g, '');
			if(monthMarker.length > 1) {
				if(month.length == 1) {
					month = "0" + month;
				}
			} else if(monthMarker.length == 0) {
				month = "";
			}

			var dateMarker = formatter.replace(/[^d]/g, '');
			if(dateMarker.length > 1) {
				if(date.length == 1) {
					date = "0" + date;
				}
			} else if(dateMarker.length == 0) {
				date = "";
			}

			var hourMarker = formatter.replace(/[^h]/g, '');
			if(hourMarker.length > 1) {
				if(hour.length == 1) {
					hour = "0" + hour;
				}
			} else if(hourMarker.length == 0) {
				hour = "";
			}

			var minuteMarker = formatter.replace(/[^m]/g, '');
			if(minuteMarker.length > 1) {
				if(minute.length == 1) {
					minute = "0" + minute;
				}
			} else if(minuteMarker.length == 0) {
				minute = "";
			}

			var secondMarker = formatter.replace(/[^s]/g, '');
			if(secondMarker.length > 1) {
				if(second.length == 1) {
					second = "0" + second;
				}
			} else if(secondMarker.length == 0) {
				second = "";
			}

			var dayMarker = formatter.replace(/[^w]/g, '');
			var curr_week = "";
			if(dayMarker.length > 0)
				curr_week = weekdays.chi[day];

			var result = formatter.replace(yearMarker, year).replace(
				monthMarker, month).replace(dateMarker, date).replace(
				hourMarker, hour).replace(minuteMarker, minute).replace(
				secondMarker, second).replace(dayMarker, curr_week);
			return result;
		},
		//获取距离offset的时间
		getDate: function(offset) {
			var d = new Date();
			var year = d.getYear();
			var month = d.getMonth();
			var date = d.getDate();
			var hour = d.getHours();
			var minute = d.getMinutes();
			var second = d.getSeconds();
			var dd = new Date(year, month, (date + offset), hour, minute,
				second);
			return dd;
		},
		//获取当前时间的分钟数
		getCurrTimeInMinute: function() {
			var curr_time = this.format(new Date(), "hh:mm");
			return parseInt(curr_time.substring(0, 2), 10) * 60 +
				parseInt(curr_time.substring(3, 5), 10);
		}
	},
	str: {
		//字符串__str前面补零至总长度为__num
		addZero: function(__str, __num) {
			__str = __str.toString();
			for(var i = __str.length; i < __num; i++) {
				__str = "0" + __str;
			}
			return __str;
		},
		//计算时间之间的分钟数，前面时间大于后面时间 时间格式为HH:mm
		getDuration: function(__t1, __t2) {
			var t1 = __t1.split(":");
			var t2 = __t2.split(":");
			var duration = 0;
			duration = (Math.floor(t2[0]) * 60 + Math.floor(t2[1])) -
				(Math.floor(t1[0]) * 60 + Math.floor(t1[1]));
			if(t1[0] > t2[0])
				duration = duration + 1440;
			return duration;
		},
		//毫秒数转分钟
		millisecondToMinute: function(__mili) {
			return parseInt((__mili / 1000) / 60);
		},
		//秒数转时间
		secondToStringTime: function(__sec) {
			var hour = Math.floor(__sec / 3600);
			var minute = Math.floor((__sec - hour * 3600) / 60);
			var second = __sec - hour * 3600 - minute * 60;
			hour = hour > 9 ? hour : "0" + hour;
			minute = minute > 9 ? minute : "0" + minute;
			second = second > 9 ? second : "0" + second;
			return hour + ":" + minute + ":" + second;
		}
	}
};
// showList对象的作用就是控制在页面列表数据信息上下滚动切换以及翻页；
// @__listSize    列表显示的长度；
// @__dataSize    所有数据的长度；
// @__position    数据焦点的位置；
// @__startplace  列表焦点Div开始位置的值；
function showList(__listSize, __dataSize, __position, __startplace, __f) {
	this.currWindow = typeof(__f) == "undefined" ? window : __f;
	this.listSize = typeof(__listSize) == "undefined" ? 0 : __listSize; //列表显示的长度；
	this.dataSize = typeof(__dataSize) == "undefined" ? 0 : __dataSize; //所有数据的长度；
	this.position = typeof(__position) == "undefined" ? 0 : __position; //当前数据焦点的位置；
	this.focusPos = 0; //当前列表焦点的位置；
	this.lastPosition = 0; //前一个数据焦点的位置；
	this.lastFocusPos = 0; //前一个列表焦点的位置；
	this.tempSize = 0; //实际显示的长度；
	this.infinite = 0; //记录数值，用来获取数据焦点的位置；
	this.more_pre = false; // 记录是否前面还有数据
	this.more_next = false; // 记录是否后面还有数据
	this.show_first_pos = 0; //记录显示的第一个数据ID
	this.show_last_pos = 0; //记录显示的最后一个数据ID

	this.fixedPos = Math.floor((this.listSize - 1) / 2);
	this.type2_check_pos = 0;

	this.pageStyle = 0; //翻页时焦点的定位，0表示不变，1表示移到列表首部；
	this.pageLoop = null; //是否循环翻页, true表示是，false表示否；
	this.showLoop = null; //是否循环显示内容,this.showLoop如果定义为true,则自动打开焦点首尾循环与循环翻页；
	this.focusLoop = null; //焦点是否首尾循环切换；
	this.focusFixed = null; //焦点是否固定，this.focusFixed如果定义为true,则自动打开循环显示内容；
	this.focusVary = 1; //当焦点发生改变时，如果前后焦点差的绝对值大于此值时，焦点再根据this.focusStyle的值做表现处理，此值必需大于0，否则默认为1；
	this.focusStyle = 0; //切换焦点时，列表焦点的表现样式，0是跳动，1表示滑动；

	this.showType = 1; //呈现的类型，0表示老的呈现方式，1表示新的滚屏呈现方式；   2表示翻页时定位在倒数第二个位置
	this.listSign = 0; //0表示top属性，1表示left属性, 也可以直接用"top"或"left"；
	this.listHigh = 30; //列表中每个行的高度，可以是数据或者数组，例如：40 或 [40,41,41,40,42];
	this.listPage = 1; //列表的总页数量；
	this.currPage = 1; //当前焦点所在页数；

	this.focusDiv = -1; //列表焦点的ID名称或者定义为滑动对象，例如："focusDiv" 或 new showSlip("focusDiv",0,3,40);
	this.focusPlace = new Array(); //记录每行列表焦点的位置值；
	this.startPlace = typeof(__startplace) == "undefined" ? 0 : __startplace; //列表焦点Div开始位置的值；

	this.haveData = function() {}; //在显示列表信息时，有数据信息就会调用该方法；
	this.notData = function() {}; //在显示列表信息时，无数据信息就会调用该方法；
	//调用以上两个方法都会收到参数为{idPos:Num, dataPos:Num}的对象，该对象属性idPos为列表焦点的值，属性dataPos为数据焦点的值；

	this.focusUp = function() {
		this.changeList(-1);
	}; //焦点向上移动；
	this.focusDown = function() {
		this.changeList(1);
	}; //焦点向下移动；
	this.pageUp = function() {
		this.changePage(-1);
	}; //列表向上鄱页；
	this.pageDown = function() {
		this.changePage(1);
	}; //列表向下鄱页；
	//开始显示列表信息
	this.startShow = function() {
		this.initAttrib();
		this.setFocus();
		this.showList();
	}
	//初始化所有属性；
	this.initAttrib = function() {
		if(typeof(this.listSign) == "number")
			this.listSign = this.listSign == 0 ? "top" : "left"; //把数值转换成字符串；
		if(typeof(this.focusDiv) == "object")
			this.focusDiv.moveSign = this.listSign; //设置滑动对象的方向值;

		if(this.focusFixed == null || (this.focusFixed && this.showType == 0))
			this.focusFixed = false; //初始化焦点是否固定，如果用户没有定义，则默认为false，如果当前showType是0，那么设置固定是无效的；
		if(this.showLoop == null)
			this.showLoop = this.focusFixed ? true : false; //初始化是否循环显示内容，如果用户没有定义并且焦点为固定，就会自动打开为true，否则为false, 需要注意的是焦点为固定时，不要强制定义为false;
		if(this.pageLoop == null)
			this.pageLoop = this.showLoop ? true : false; //初始化是否循环翻页，如果用户没有定义并且循环显示内容，就会自动打开为true，否则为false, 需要注意的是循环显示内容时，不要强制定义为false;
		if(this.focusLoop == null)
			this.focusLoop = this.showLoop ? true : false; //初始化焦点是否首尾循环切换，如果用户没有定义并且循环显示内容，就会自动打开为true，否则为false, 需要注意的是循环显示内容时，不要强制定义为false;
		if(!this.focusFixed && this.dataSize < this.listSize)
			this.showLoop = false;

		if(this.focusVary < 1)
			this.focusVary = 1;
		if(this.focusPos >= this.listSize)
			this.focusPos = this.listSize - 1;
		if(this.focusPos < 0)
			this.focusPos = 0;
		if(this.position >= this.dataSize)
			this.position = this.dataSize - 1;
		if(this.position < 0)
			this.position = 0;
		this.lastPosition = this.infinite = this.position;

		this.initPlace();
		this.initFocus();
		this.lastFocusPos = this.focusPos;
	}
	//初始化焦点位置；
	this.initFocus = function() {
		this.tempSize = this.dataSize < this.listSize ? this.dataSize :
			this.listSize;
		if(this.showType == 0) { //当前showType为0时，用户定义列表焦点是无效的，都会通过数据焦点来获取；
			this.focusPos = this.position % this.listSize;
		} else if(!this.focusFixed && !this.showLoop) { //当前showType为1，焦点不固定并且不循环显示内容时，判断当前用户定义的列表焦点是否超出范围，如果是则重新定义；
			var tempNum = this.position - this.focusPos;
			if(tempNum < 0 || tempNum > this.dataSize - this.tempSize)
				this.focusPos = this.position < this.tempSize ? this.position :
				this.tempSize - (this.dataSize - this.position);
		}
	}
	//处理每行(列)所在的位置，并保存在数组里；
	this.initPlace = function() {
		var tmph = this.listHigh;
		var tmpp = [this.startPlace];
		for(var i = 1; i < this.listSize; i++)
			tmpp[i] = typeof(tmph) == "object" ? (typeof(tmph[i - 1]) == "undefined" ? tmph[tmph.length - 1] +
				tmpp[i - 1] :
				tmph[i - 1] + tmpp[i - 1]) :
			tmph * i + tmpp[0];
		this.focusPlace = tmpp;
	}
	//切换焦点的位置
	this.changeList = function(__num) {
		if(this.dataSize == 0)
			return;
		if((this.position + __num < 0 || this.position + __num > this.dataSize - 1) &&
			!this.focusLoop)
			return;
		this.changePosition(__num);
		this.checkFocusPos(__num);
	}
	//切换数据焦点的值
	this.changePosition = function(__num) {
		this.infinite += __num;
		this.lastPosition = this.position;
		this.position = this.getPos(this.infinite, this.dataSize);
	}
	//调整列表焦点并刷新列表；
	this.checkFocusPos = function(__num) {
		if(this.showType == 0) {
			var tempNum = this.showLoop ? this.infinite : this.position;
			var tempPage = Math.ceil((tempNum + 1) / this.listSize);
			this.changeFocus(this.getPos(tempNum, this.listSize) -
				this.focusPos);
			if(this.currPage != tempPage) {
				this.currPage = tempPage;
				this.showList();
			}
		} else {
			if((this.lastPosition + __num < 0 || this.lastPosition + __num > this.dataSize - 1) &&
				!this.showLoop && !this.focusFixed) {
				this.changeFocus(__num * (this.tempSize - 1) * -1);
				this.showList();
				return;
			}

			var tempNumUp = __num * this.fixedPos;
			var tempNumDown = __num * (this.listSize - 1 - this.fixedPos);
			// 数据的起点 新增type=2 如果firetPos<0 lastPos>dataSize,不更新数据
			var firetPos = this.position - this.focusPos; //获取当前页列表首部的数据焦点；
			var lastPos = this.position - this.focusPos + this.listSize; //获取当前页列表尾部的数据焦点；
			// 原来为 1 倒数第二个开始处理，改进为超过一半数量就开始进行移动
			this.type2_check_pos = this.listSize - 1;
			var mod2 = this.listSize % 2;
			if(__num == 1) {
				if(mod2 == 0) this.type2_check_pos = parseInt(this.listSize / 2) + 1;
				else this.type2_check_pos = Math.ceil(this.listSize / 2);
			} else if(__num == -1) {
				if(mod2 == 0) this.type2_check_pos = parseInt(this.listSize / 2) - 2;
				else this.type2_check_pos = Math.ceil(this.listSize / 2) - 2;
			}
			if(this.type2_check_pos < 0) this.type2_check_pos = 0;
			if(this.type2_check_pos >= this.listSize) this.type2_check_pos = this.listSize - 1;
			if(this.focusPos + __num < 0 ||
				this.focusPos + __num > this.listSize - 1 ||
				this.focusFixed) {
				this.showList();
			} else if(this.showType == 2 && !this.showLoop && Math.abs(__num) == 1 &&
				((__num == 1 && this.focusPos + __num == this.type2_check_pos && this.dataSize > this.listSize && lastPos <= this.dataSize) ||
					(__num == -1 && this.focusPos + __num == this.type2_check_pos && this.dataSize > this.listSize && firetPos >= 0))) {
				this.showList();
			} else if(this.showType == 3 &&
				!this.showLoop &&
				Math.abs(__num) == 1 &&
				((this.focusPos + tempNumUp == 0 && this.lastPosition +
					tempNumUp != 0) || (this.focusPos + tempNumDown == this.listSize - 1 && this.lastPosition +
					tempNumDown != this.dataSize - 1))) {
				this.showList();
			} else {
				this.changeFocus(__num);
			}
		}
	}
	//切换列表焦点的位置
	this.changeFocus = function(__num) {
		this.lastFocusPos = this.focusPos;
		this.focusPos += __num;
		this.setFocus(__num);
	}
	//设置调整当前焦点的位置；
	this.setFocus = function(__num) {
		if(typeof(this.focusDiv) == "number")
			return; //如果没定义焦点DIV，则不进行设置操作；
		var tempBool = this.focusStyle == 0 &&
			(Math.abs(this.focusPos - this.lastFocusPos) > this.focusVary || (Math
				.abs(this.position - this.lastPosition) > 1 && !this.showLoop));
		if(typeof(this.focusDiv) == "string") {
			this.$(this.focusDiv).style[this.listSign] = this.focusPlace[this.focusPos]; //直接设置焦点位置；
		} else if(typeof(__num) == "undefined" || tempBool) {
			this.focusDiv.tunePlace(this.focusPlace[this.focusPos]); //直接定位焦点；
		} else if(__num != 0) { //滑动焦点；
			this.focusDiv.moveStart(__num / Math.abs(__num), Math
				.abs(this.focusPlace[this.focusPos] -
					this.focusPlace[this.lastFocusPos]));
		}
	}
	//切换页面列表翻页
	this.changePage = function(__num) {
		if(this.dataSize == 0)
			return; //如果数字长度为0，则返回
		var isBeginOrEnd = this.currPage + __num < 1 ||
			this.currPage + __num > this.listPage; //判断当前是否首页跳转尾页或尾页跳转首页;
		if(this.showLoop) { //如果内容是循环显示，则执行下面的翻页代码；
			if(isBeginOrEnd && !this.pageLoop)
				return;
			var tempNum = this.listSize * __num;
			if(!this.focusFixed && this.pageStyle != 0 && this.focusPos != 0) {
				this.changePosition(this.focusPos * -1);
				this.checkFocusPos(this.focusPos * -1);
			}
			this.changePosition(tempNum);
			this.checkFocusPos(tempNum);
		} else {
			if(this.dataSize <= this.listSize)
				return; //如果数据长度小长或等于列表显示长度，则不进行翻页；
			if(this.showType == 0) {
				if(isBeginOrEnd && !this.pageLoop)
					return; //如果是首页跳转尾页或尾页跳转首页, this.pageLoop为否，则不进行翻页；
				var endPageNum = this.dataSize % this.listSize; //获取尾页个数;
				var isEndPages = (this.getPos(this.currPage - 1 + __num,
						this.listPage) + 1) *
					this.listSize > this.dataSize; //判断目标页是否为尾页;
				var overNum = isEndPages && this.focusPos >= endPageNum ? this.focusPos +
					1 - endPageNum :
					0; //判断目标页是否为尾页，如果是并且当前列表焦点大于或等于尾页个数，则获取它们之间的差；
				var tempNum = isBeginOrEnd && endPageNum != 0 ? endPageNum :
					this.listSize; //判断当前是否首页跳转尾页或尾页跳转首页，如果是并且尾页小于this.listSize，则获取当前页焦点与目标页焦点的差值，否则为默认页面显示行数；
				overNum = this.pageStyle == 0 ? overNum : this.focusPos; //判断当前翻页时焦点的style, 0表示不变，1表示移到列表首部；
				tempNum = tempNum * __num - overNum;
				this.changePosition(tempNum);
				this.checkFocusPos(tempNum);
			} else {
				var tempPos = this.position - this.focusPos; //获取当前页列表首部的数据焦点；
				var tempFirst = this.dataSize - this.tempSize; //获取尾页第一个数据焦点的位置；
				if(tempPos + __num < 0 || tempPos + __num > tempFirst) {
					if(!this.pageLoop)
						return; //不循环翻页时跳出，否则获取翻页后的数据焦点;
					tempPos = __num < 0 ? tempFirst : 0;
				} else {
					tempPos += this.tempSize * __num;
					if(tempPos < 0 || tempPos > tempFirst)
						tempPos = __num < 0 ? 0 : tempFirst;
				}
				var tempNum = this.pageStyle == 0 || this.focusFixed ? this.focusPos :
					0; //判断当前翻页时焦点的style, 取得列表焦点位置；
				if(!this.focusFixed && this.pageStyle != 0 &&
					this.focusPos != 0)
					this.changeFocus(this.focusPos * -1); //如果this.focusPos不为0，则移动列表焦点到列表首部；
				this.changePosition(tempPos - this.position + tempNum);
				this.showList();
			}
		}
	}
	//显示列表信息
	this.showList = function() {
		var tempPos = this.position - this.focusPos; //获取当前页列表首部的数据焦点；
		this.show_first_pos = this.getPos(tempPos, this.dataSize); //记录显示的第一个数据ID
		this.more_pre = (tempPos > 0);
		var max_tempPos = tempPos;
		for(var i = tempPos; i < tempPos + this.listSize; i++) {
			//定义一个对象，设置当前列表焦点和数据焦点值；
			var tempObj = {
				idPos: i - tempPos,
				dataPos: this.getPos(i, this.dataSize)
			};
			//当i的值在this.dataSize的范围内或内容循环显示时，调用显示数据的函数，否则调用清除的函数；
			if((i >= 0 && i < this.dataSize) || (this.showLoop && this.dataSize != 0)) {
				max_tempPos = i;
				this.show_last_pos = tempObj.dataPos; //记录显示的最后一个数据ID
				this.haveData(tempObj);
			} else {
				this.notData(tempObj);
			}
		}

		this.more_next = (max_tempPos < this.dataSize - 1);
		this.currPage = Math.ceil((this.position + 1) / this.listSize);
		this.listPage = Math.ceil(this.dataSize / this.listSize);
	}
	//清除列表信息
	this.clearList = function() {
		for(var i = 0; i < this.listSize; i++)
			this.notData({
				idPos: i,
				dataPos: this.getPos(i, this.dataSize)
			});
	}
	this.getPos = function(__num, __size) {
		return __size == 0 ? 0 : (__num % __size + __size) % __size;
	}
	this.$ = function(__id) {
		return this.currWindow.document.getElementById(__id);
	}
}

function showSlip(__name, __sign, __delay, __time, __f) {
	this.Windows = typeof(__f) == "undefined" ? window : __f;
	this.moveObj = this.Windows.document.getElementById(__name);
	this.moveSize = 500;
	this.moveType = 1;
	this.moveSign = typeof(__sign) == "number" ? (__sign == 0 ? "top" : "left") :
		__sign;
	this.endPlace = this.moveObj.style[this.moveSign];
	this.currPlace = this.endPlace;
	this.loadtimer = null;
	this.spaceTime = __time == 40 ? "200ms" : __time;
	this.delayValue = __delay;
	this.stepSize = 2;
	this.stepType = 0;
	this.moveObj.style.webkitTransitionDuration = this.spaceTime;
	this.listener = ["onMoveStart", "onMoveProgress", "onMoveEnd"];
	this.addListener = function(__obj) {
		var temp = this.listener;
		for(var i = 0; i < temp.length; i++)
			this[temp[i]] = typeof(__obj[temp[i]]) == "function" ? __obj[temp[i]] :
			function() {};
	}
	this.delListener = function() {
		var temp = this.listener;
		for(var i = 0; i < temp.length; i++)
			this[temp[i]] = function() {};
	}
	this.delListener();

	this.moveStart = function(__type, __size) {
		this.moveStop();
		this.onMoveStart();
		this.moveType = __type;
		this.moveSize = __size;
		this.endPlace += this.moveSize * this.moveType;
		this.moveGoto();
	}
	this.moveGoto = function() {
		this.currPlace = this.endPlace;
		this.setcurrPlace();
		var self = this;
		this.loadtimer = this.Windows.setTimeout(function() {
			self.onMoveEnd();
		}, 400);
	}
	this.setcurrPlace = function() {
		this.moveObj.style[this.moveSign] = this.currPlace;
	}
	this.tunePlace = function(__num) {
		this.endPlace = __num;
		this.currPlace = this.endPlace;
		this.moveObj.style.webkitTransitionDuration = "0ms";
		this.setcurrPlace();
		this.moveObj.style.webkitTransitionDuration = this.spaceTime;
	}
	this.moveStop = function() {
		this.Windows.clearTimeout(this.loadtimer);
	}
}

//inputObj=new input_obj("menuNum"+menuBox.focusPos, "num", menuData[menuBox.position].num+"", window, 4,"images/focus.gif","images/global_tm.gif");
//inputObj.lose_focus();

function input_obj(id, type, start_str, win_obj, max_length, cursor_img,
	blank_img, img_height) {
	this.id = id;
	this.type = (typeof(type) == "undefined" ? 'normal' : type);
	this.start_str = (typeof(start_str) == "undefined" ? '' : start_str);
	this.win_obj = (typeof(win_obj) == "undefined" ? window : win_obj);
	this.cursor_img = (typeof(cursor_img) == "undefined" ? 'focus.gif' :
		cursor_img);
	this.blank_img = (typeof(blank_img) == "undefined" ? 'global_tm.gif' :
		blank_img);
	this.img_height = (typeof(img_height) == "undefined" ? 25 : img_height);
	this.max_length = (typeof(max_length) == "undefined" ? 8 : max_length);
	this.input_timeout = -1;
	this.num_list = [
		["0"],
		[" ", "1"],
		["A", "B", "C", "2", "a", "b", "c"],
		["D", "E", "F", "3", "d", "e", "f"],
		["G", "H", "I", "4", "g", "h", "i"],
		["J", "K", "L", "5", "j", "k", "l"],
		["M", "N", "O", "6", "m", "n", "o"],
		["P", "Q", "R", "S", "7", "p", "q", "r", "s"],
		["T", "U", "V", "8", "t", "u", "v"],
		["W", "X", "Y", "Z", "9", "w", "x", "y", "z"]
	];
	this.input_str = this.start_str;
	this.list_index = -1;
	this.input_index = 0;
	this.cursor_pos = this.input_str.length;
	this.pwd_mark = "●";

	this.show_cursor = function() {
		this.$(this.id).innerHTML = this.get_str();
	};

	this.get_input = function(num) {
		if(this.type == "password" || this.type == "num") {
			if(this.input_str.length < this.max_length) {
				this.input_str = this.input_str.substr(0, this.cursor_pos) +
					num + this.input_str.substr(this.cursor_pos);
				this.cursor_pos++;
				this.$(this.id).innerHTML = this.get_str();
			}
		} else {
			if(this.list_index == num) {
				if(this.input_str.length < (this.max_length + 1)) {
					this.input_index++;
					if(this.input_index >= this.num_list[num].length)
						this.input_index = 0;
					clearTimeout(this.input_timeout);
					var self = this;
					this.input_timeout = setTimeout(function() {
						self.list_index = -1
					}, 800);
					var select_list = this.num_list[this.list_index];
					this.input_str = this.input_str.substr(0,
							(this.cursor_pos - 1)) +
						select_list[this.input_index] +
						this.input_str.substr(this.cursor_pos);
					this.$(this.id).innerHTML = this.get_str();
				}
			} else {
				if(this.input_str.length < this.max_length) {
					this.list_index = num;
					clearTimeout(this.input_timeout);
					var self = this;
					this.input_timeout = setTimeout(function() {
						self.list_index = -1
					}, 800);
					this.input_index = 0;
					var select_list = this.num_list[this.list_index];
					this.input_str = this.input_str.substr(0, this.cursor_pos) +
						select_list[this.input_index] +
						this.input_str.substr(this.cursor_pos);
					this.cursor_pos++;
					this.$(this.id).innerHTML = this.get_str();
				}
			}
		}
	};

	this.del_input = function() {
		if(this.input_str.length > 0 && this.cursor_pos > 0) {
			this.cursor_pos--;
			this.input_str = this.input_str.substr(0, this.cursor_pos) +
				this.input_str.substr(this.cursor_pos + 1);
			this.$(this.id).innerHTML = this.get_str();
		}
	};

	this.clear_input = function() {
		this.input_str = this.start_str;
		this.cursor_pos = this.input_str.length;
		this.input_index = 0;
	};

	this.move_input = function(num) {
		this.cursor_pos += num;
		if(this.cursor_pos < 0)
			this.cursor_pos = 0;
		else if(this.cursor_pos > this.input_str.length)
			this.cursor_pos = this.input_str.length;
		this.$(this.id).innerHTML = this.get_str();
	};

	this.get_str = function() {
		var b_img = '<img src=' + this.blank_img + ' width=2 height=' +
			this.img_height + '>';
		var c_img = '<img src=' + this.cursor_img + ' width=2 height=' +
			this.img_height + '>';
		var temp_str = ((this.cursor_pos > 0) ? b_img : c_img);
		if(this.type == "password") { //如果输入的为密码
			for(var i = 0; i < this.input_str.length; i++) {
				if(i == (this.cursor_pos - 1))
					temp_str += this.pwd_mark + c_img;
				else
					temp_str += this.pwd_mark + b_img;
			}
		} else if(this.type == "num") {
			for(var i = 0; i < this.input_str.length; i++) {
				if(i == (this.cursor_pos - 1))
					temp_str += this.input_str.charAt(i) + c_img;
				else
					temp_str += this.input_str.charAt(i) + b_img;
			}
		} else {
			if(this.cursor_pos > 0) {
				for(var i = 0; i < (this.cursor_pos - 1); i++) {
					temp_str += this.input_str.substr(i, 1) + b_img;
				}
				temp_str += this.input_str.substr((this.cursor_pos - 1), 1) +
					c_img;
			}
			for(var j = this.cursor_pos; j < this.input_str.length; j++) {
				temp_str += this.input_str.substr(j, 1) + b_img;
			}
		}
		return temp_str;
	};

	this.lose_focus = function() {
		var b_img = '<img src=' + this.blank_img + ' width=2 height=' +
			this.img_height + '>';
		var temp_str = b_img;
		if(this.type == "password") {
			for(var i = 0; i < this.input_str.length; i++) {
				temp_str += this.pwd_mark + b_img;
			}
		} else {
			for(var i = 0; i < this.input_str.length; i++) {
				temp_str += this.input_str.charAt(i) + b_img;
			}
		}
		this.$(this.id).innerHTML = temp_str;
	}

	this.$ = function(id) {
		if(typeof(this.win_obj) == "object") {
			return this.win_obj.document.getElementById(id);
		} else {
			return document.getElementById(id);
		}
	}
};
//滚动条
function ScrollBar(id, barId, f) {
	this.obj = null;
	this.barObj = null;
	if(typeof(f) == "object") {
		this.obj = f.document.getElementById(id);
		if(typeof(barId) != "undefined") {
			this.barObj = f.document.getElementById(barId);
		}
	} else {
		this.obj = document.getElementById(id);
		if(typeof(barId) != "undefined") {
			this.barObj = document.getElementById(barId);
		}
	}
}

ScrollBar.prototype.init = function(totalNum, pageSize, maxBarLength, startPos,
	type) {
	this.startPos = startPos;
	var percent = 1;
	if(totalNum > pageSize) {
		percent = pageSize / totalNum;
	}
	var barLength = percent * maxBarLength;
	if(typeof(type) != "undefined") {
		if(this.barObj != null) {
			this.barObj.style.height = Math.round(barLength) + "px";
		} else {
			this.obj.style.height = Math.round(barLength) + "px";
		}
		this.endPos = this.startPos + (maxBarLength - barLength); //2008-10-16
	} else {
		this.endPos = this.startPos + maxBarLength;
	}
	if(totalNum > 1) {
		this.footStep = (this.endPos - this.startPos) / (totalNum - 1);
	} else {
		this.footStep = 0;
	}
};

ScrollBar.prototype.scroll = function(currPos) {
	var tempPos = this.startPos + this.footStep * currPos;
	this.obj.style.top = Math.round(tempPos) + "px";
};

var Event = {
	mapping: function(__event) {
		var keycode = __event.which || __event.keyCode;
		//iPanel.debug("cdq url = " + iPanel.mainFrame.location.href + "  keycode = " + keycode);
		var code = "";
		var name = "";
		var args = {};

		if(keycode < 58 && keycode > 47) { //数字键
			args = {
				modifiers: __event.modifiers,
				value: (keycode - 48),
				type: 0,
				isGlobal: false
			};
			code = "KEY_NUMERIC";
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
					code = "KEY_UP";
					break;
				case 2:
				case 40:
					code = "KEY_DOWN";
					break;
				case 3:
				case 37:
					code = "KEY_LEFT";
					break;
				case 4:
				case 39:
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
				case 340:
				case 8:
				case 283:
					code = "KEY_BACK";
					break;
				case 372:
				case 290:
				case 33:
				case 66:
					code = "KEY_PAGE_UP";
					break;
				case 373:
				case 34:
				case 70:
				case 291:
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
				case 520:
					code = "KEY_STOCK";
					break;
				case 769:
					code = "KEY_F2";
					break;
				case 770:
					code = "KEY_F3";
					break;
				case 768:
					code = "KEY_F1";
					break;
				case 515:
					code = "KEY_HELP";
					break;
				case 521:
					code = "KEY_MAIL";
					args.type = 1;
					break;
				case 561: //输入法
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
				case 570:
					code = "KEY_FAVORITE";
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
					code = "CA_MESSAGE_OPEN";
					args.type = 1;
					break;
				case 5351:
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
				case 8335: //定时器提醒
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
					code = "IPANEL_PLAY_END";
					break;
				case 5211:
					code = "EIS_VOD_RELEASE_SUCCESS";
					break;
				case 5225:
					code = "EIS_VOD_USER_EXCEPTION";
					break;
				case 5226:
					code = "EIS_VOD_GET_PARAMETER_SUCCESS";
					args.type = 1;
					break;
				case 5227:
					code = "EIS_VOD_GET_PARAMETER_FAILED";
					args.type = 1;
					break;


					//应用自定义系统消息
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
					/*****************************************************/

				case 771:
					iPanel.mainFrame.location.reload();
					break;
			}
		}
		return {
			code: code,
			args: args,
			name: name
		};
	}
};

function $(__id) {
	return document.getElementById(__id);
}

function strLength(str) {
	var leng = 0;
	var a = str.split("");
	for(var i = 0; i < a.length; i++) {
		if(a[i].charCodeAt(0) < 299)
			leng++;
		else
			leng += 2;
	}
	return leng;
}

function trim(str) {
	return str.replace(/(^\s*)|(\s*$)/g, "");
}

//获取cookie
function getCookie(cookiename) {
	var cookievalue = '';
	var strCookie = document.cookie;
	var arrCookie = strCookie.split(";");
	for(var i = 0; i < arrCookie.length; i++) {
		var arr = arrCookie[i].split("=");
		if(cookiename + '' == trim(arr[0])) {
			cookievalue = trim(arrCookie[i]
				.substring(arrCookie[i].indexOf('=') + 1));
			break;
		}
	}
	return cookievalue.replace(/\"/g, "");
}
//删除cookie
function delCookie(sName) {
	document.cookie = sName +
		"=;path=/; expires=Fri, 31 Dec 1999 23:59:59 GMT;";
}
//设置cookie
function setCookie(sName, sValue) {
	document.cookie = sName + "=" + escape(sValue) + ";path=/;expires=;";
}

//该函数是为了解决，当字符长度超过限制的显示字符减切问题，
//直接通过字符的字节码长度进行减切，比起按中英文减切，更精确，更灵活。主要是针对，中文里面夹杂的英文或者是数字，英文标点符号等所占字节不一致的情况
//str传入的字符串，limitpxLen所要存入的td的宽度(px)，
//isAddPoint当超过限制长度时是否加上"..." true--'...'/false 不需要,
//offSet离结束点的间隙，1 大约一个字节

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


//链接地址编码
function url2hex(str) {
    var a = str.split("");
    var result = '';
    for ( var i = 0; i < a.length; i++) {
        if (a[i] == '/')
            result += '%2F';
        else if (a[i] == ':')
            result += '%3A';
        else if (a[i] == '?')
            result += '%3F';
        else if (a[i] == '=')
            result += '%3D';
        else if (a[i] == '&')
            result += '%26';
        else if (a[i] == '%')
            result += '%25';
        else if (a[i] == ' ')
            result += '%20';
        else if (a[i] == '+')
            result += '%2B';
        else
            result += a[i];
    }
    return result;
}
//链接地址解码
function hex2url(str) {
    str=str.replace(/\%2F/g, "/");
    str=str.replace(/\%3A/g, ":");
    str=str.replace(/\%3F/g, "?");
    str=str.replace(/\%3D/g, "=");
    str=str.replace(/\%26/g, "&");
    str=str.replace(/\%25/g, "%");
    str=str.replace(/\%20/g, " ");
    str=str.replace(/\%2B/g, "+");
    return str;
}
//获取url带的参数paras
 function getUrlParam(url,paras) {
    if(trim(url)=='')return "";
    var paraString = url.substring(url.indexOf("?") + 1, url.length).split("&");
    var paraObj = {}
     for (var i = 0;i<paraString.length; i++) {
        j = paraString[i];
        paraObj[j.substring(0, j.indexOf("=")).toLowerCase()] = j.substring(j.indexOf("=") + 1, j.length);
    }
    var returnValue = paraObj[paras.toLowerCase()];
    if (typeof (returnValue) == "undefined") {
        return "";
    } else {
        return returnValue;
    }
}

function changeURLParameter(url, param, paramVal) {
	var newAdditionalURL = "";
	var tempArray = url.split("?");
	var baseURL = tempArray[0];
	var additionalURL = tempArray[1];
	var temp = "";
	if (additionalURL) {
		tempArray = additionalURL.split("&");
		for (i = 0; i < tempArray.length; i++) {
			if (tempArray[i].split('=')[0] != param) {
				newAdditionalURL += temp + tempArray[i];
				temp = "&";
			}
		}
	}

	var rows_txt = temp + "" + param + "=" + paramVal;
	return baseURL + "?" + newAdditionalURL + rows_txt;
}

// 跳转页面（跳转地址，返回地址）
function go(url, back_url) {
	back_url = typeof (back_url) == "undefined" ? page_url : back_url;
	if (url.indexOf("?") > 0)
		window.location.href = url + "&stbid=" + stbid + "&return_url=" + url2hex(back_url);
	else window.location.href = url + "?stbid=" + stbid + "&return_url=" + url2hex(back_url);
}

// 返回上一级页面
function go_back(return_url1) {
	if (typeof (return_url1) == "undefined" || null == return_url1 || "" == return_url1)
		history.back();
	else
		window.location.href = hex2url(return_url1);
}
// 返回首页
function go_home() {
	window.location.href = iPanel.getGlobalVar("tvPortalUrl");
}

document.onkeydown = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	return eventHandler(Event.mapping(evt), 1);
};
document.onirkeypress = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	return eventHandler(Event.mapping(evt), 1);
};
document.onsystemevent = function(event) {
	var evt = event ? event : (window.event ? window.event : null);
	return eventHandler(Event.mapping(evt), 2);
};

var items = 0;
var out;
var clear;

//返回键处理
function goBack() {
	if(items == 0) {
		out = window.setInterval("goto('http://dvb.xmiptv.net:8088/default.htm')", 1000);
	} else {
		clearTimeout(out);
		window.setInterval("goto('http://dvb.xmiptv.net:8088/hd_index.jsp')", 300);
	}
	items = 1;
}

function goto(url) {
	if(url.indexOf('http://') == -1) {
		url = 'http://' + url;
	}
	window.location = url;
}

/*
 * complexSlider对象的作用就是控制Div层的滑动；
 * @param _id  所要滑动div对象的ID名称；
 * @param _oldX 初始横坐标
 * @param _oldY 初始纵坐标 
 * 
 */
function complexSlider(_id, _oldX, _oldY, _step, _timeDelay) {
	this.moveObj = window.document.getElementById(_id); //所要滑动的对象；
	this.x = _oldX;
	this.y = _oldY;

	this.moveSize = 500; //每一次滑动的距离；

	//滑动结束位置；
	this.endX = _oldX;
	this.endY = _oldY;

	this.loadtimer = null;
	this.spaceTime = _timeDelay; //滑动间隔时间,默认值(40)；
	this.delayValue = _step; //此值是控制步长的，每次滑动的步长就是到终点所剩距离的this.delayValue分之一,默认值(4)；

	//开始滑动对象
	//_type="x" 表示横坐标， _type="y" 表示纵坐标
	//_direct=-1表示反向（左或上），_direct=1表示正向（右或下）

	this.moveStart = function(_type, _direct, _size) {
		this.moveStop();
		this.moveType = _type;
		this.moveDirect = _direct;
		this.moveSize = _size;
		if(this.moveType == "x") {
			this.endX += this.moveSize * this.moveDirect;
		} else if(this.moveType == "y") {
			this.endY += this.moveSize * this.moveDirect;
		}
		this.moveGoto();
	}

	//计算当前要滑动的位置
	this.moveGoto = function() {
		this.moveStop();
		//取this.delayValue为步长的缓冲滑动效果
		if(this.moveType == "x") {
			var xStep = Math.ceil(Math.abs((this.endX - this.x) / this.delayValue)) * this.moveDirect; //计算步长
			this.x += xStep;
			if((this.moveDirect == -1 && this.x <= this.endX) || (this.moveDirect == 1 && this.x >= this.endX) || xStep == 0) { //判断是否到达终点
				this.x = this.endX;
				this.setcurrPlace();
				this.moveStop();
			} else {
				var self = this;
				this.setcurrPlace();
				this.loadtimer = window.setTimeout(function() {
					self.moveGoto();
				}, this.spaceTime);
			}
		} else if(this.moveType == "y") {
			var yStep = Math.ceil(Math.abs((this.endY - this.y) / this.delayValue)) * this.moveDirect; //计算步长
			this.y += yStep;
			if((this.moveDirect == -1 && this.y <= this.endY) || (this.moveDirect == 1 && this.y >= this.endY) || yStep == 0) { //判断是否到达终点
				this.y = this.endY;
				this.setcurrPlace();
				this.moveStop();
			} else {
				var self = this;
				this.setcurrPlace();
				this.loadtimer = window.setTimeout(function() {
					self.moveGoto();
				}, this.spaceTime);
			}
		}
	}

	//设置滑动对象的位置
	this.setcurrPlace = function() {
		if(this.moveType == "x") {
			this.moveObj.style["left"] = this.x + "px";
		} else if(this.moveType == "y") {
			this.moveObj.style["top"] = this.y + "px";
		}
	}

	//调整对象位置，参数__num是将要调整位置的值
	this.resetPosition = function(_x, _y) {
		this.endX = _x;
		this.endY = _y;
		this.x = this.endX;
		this.y = this.endY;
		this.moveObj.style["left"] = this.x + "px";
		this.moveObj.style["top"] = this.y + "px";
	}

	this.resetX = function(_x) {
		this.endX = _x;
		this.x = this.endX;
		this.moveObj.style["left"] = this.x + "px";
	}

	this.resetY = function(_y) {
		this.endY = _y;
		this.y = this.endY;
		this.moveObj.style["top"] = this.y + "px";
	}

	//对象停止滑动
	this.moveStop = function() {
		window.clearTimeout(this.loadtimer);
	}

}

var stbid = get_stbid(); 
// 获取智能卡号
/*  function get_stbid() {
	var ca_number = "";
	if(typeof(CAManager) != "undefined")
		ca_number = CAManager.cardSerialNumber;
	if(typeof(ca_number) == "undefined") ca_number = "";
	if(ca_number == "") ca_number = getCookie("stbid");
	if(check_iPanelBox() || check_AndroidBox()) {
		if(ca_number == "")
			ca_number = iPanel.getGlobalVar("ca_number");
		else
			iPanel.setGlobalVar("ca_number", ca_number);
	}
	if(typeof(ca_number) == "undefined") ca_number = "";
	if(ca_number.length < 16) ca_number = "";
	return ca_number;
} */ 


function get_stbid() {
    var ca_number = "";
    if (check_IptvBox()) {
        ca_number = Authentication.CTCGetConfig("userId");
		if (ca_number == "")
            ca_number = iPanel.getGlobalVar("ca_number");
        else
            iPanel.setGlobalVar("ca_number", ca_number);
		if (typeof (ca_number) == "undefined") ca_number = "";
		if (ca_number == "null") ca_number = "";
		if (ca_number == "") ca_number = getCookie("stbid");
		
    }else{
		if(typeof(CAManager) != "undefined")
			ca_number = CAManager.cardSerialNumber;
		if(typeof(ca_number) == "undefined") ca_number = "";
		if(ca_number == "") ca_number = getCookie("stbid");
		if(check_iPanelBox() || check_AndroidBox()) {
			if(ca_number == "")
				ca_number = iPanel.getGlobalVar("ca_number");
			else
				iPanel.setGlobalVar("ca_number", ca_number);
		}
		if(typeof(ca_number) == "undefined") ca_number = "";
		if(ca_number.length < 16) ca_number = "";
	}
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
    if (navigator.appVersion.toLowerCase().indexOf("iptvbox") != -1) {
        return true;
    }
    return false;
}