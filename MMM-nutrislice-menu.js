/* global Module, MenuProvider */

/* Magic Mirror
 * Module: MMM-nutrislice-menu
 *
 * By Kurtis Blankenship
 * MIT Licensed.n 
 */

Module.register("MMM-nutrislice-menu", {
	defaults: {
		updateInterval: 3600000, //1 hour
		retryDelay: 60000, //1 minute
		menuSource: "WebMenu", //also supports Nutrislice
		nutrisliceEndpoint: "",
		webMenuId: "6a4bb45199c2cb197d6071d1", 
		itemLimit: 0,
		showPast: true,
		daysToShow: 5,
		retryLimit: 10,
		dayText: {
			"Day 1":"1-PE",
			"Day 2":"2-Art & Science",
			"Day 3":"3-PE & Henry Library",
			"Day 4":"4-Music & Deb Library"
		},
		showMenuText: true,
		weekdayShort: true
	},

	menuProvider: null,

	requiresVersion: "2.1.0", // Required version of MagicMirror
	start: function () {
		Log.info("Starting module: " + this.name);
		var dataNotification = null;
		var dataNotification2 = null;

		//Flag for check if module is loaded
		this.loaded = false;
		this.retryCnt = 0;
		

		//start menuProvider
		this.menuProvider = MenuProvider.initialize(this);
		this.menuProvider.start();

		if (this.loaded === false) {
			this.updateDom(this.config.animationSpeed);
		}
		this.loaded = true;

		this.scheduleUpdate(1);
	},
	/* scheduleUpdate()
	 * Schedule next update.
	 *
	 * argument delay number - Milliseconds before next update.
	 *  If empty, this.config.updateInterval is used.
	 */
	scheduleUpdate: function (delay) {
		if (this.retryCnt <= this.config.retryLimit) {
			var nextLoad = this.config.updateInterval;
			if (typeof delay !== "undefined" && delay >= 0) {
				nextLoad = delay;
			}
			setTimeout(() => {
				if (this.config.menuSource == "Nutrislice") {
					this.sendSocketNotification("FETCH_CURRENT_WEEK_MENU",this.menuProvider.getMenuData(true, true));
				} else {
					this.sendSocketNotification("FETCH_WEBMENU_ID",this.menuProvider.getMenuData(true, false));
				}
			 }, nextLoad);
		} else {
			updateDom()
		}
	},
	getDom: function () {
		const itemLimit = this.config.itemLimit;

		// create element wrapper for show into the module
		var wrapper = document.createElement("div");
		wrapper.className = "dimmed small";

		var messageElement = document.createElement("div");
		if (this.config.menuSource == "Nutrislice"){
			if (this.config.nutrisliceEndpoint ===""){
				messageElement.innerHTML = "No <i>nutrislice Endpoint</i> set in config file";
				wrapper.appendChild(messageElement);
				return wrapper;
			}
			if (this.menuProvider.buildBaseEndpoint() == ""){
				messageElement.innerHTML = "Unreconized <i>nutrislice Endpoint</i> set in config file";
				wrapper.appendChild(messageElement);
				return wrapper;
			}
		} else if (this.config.menuSource = "WebMenu") {
			if (this.config.webMenuId === ""){
				messageElement.innerHTML = "No <i>webMenuId</i> set in config file";
				wrapper.appendChild(messageElement);
				return wrapper;
			}
		} else {
			messageElement.innerHTML = "Unreconized <i>menuSource</i> set in config file";
				wrapper.appendChild(messageElement);
				return wrapper;
		}
		if (!this.loaded) {
			messageElement.innerHTML = this.translate("LOADING");
			wrapper.appendChild(messageElement);
			return wrapper;
		}
		if (this.retryCnt > this.config.retryLimit) {
			messageElement.innerHTML = this.translate("NO_MORE_RETRY");
			wrapper.appendChild(messageElement);
			return wrapper;
		}
		if (!this.menuIdPayload  && this.menuIdList == []) {
			const currentDate = new Date();
			const currentMonth = this.getMonth(currentDate);
			const currentYear = this.getYear(currentDate);
			messageElement.innerHTML = this.translate("LOADING DATA");
			wrapper.appendChild(messageElement);
			menuIdPayload.forEach(function (menu) {
				if (menu.month == currentMonth && menu.year == currentYear) {
					this.menuIdList.push(menu._id.$id)
					this.menuIdList.push(menu.nextMonthPublished.id)
					messageElement.innerHTML = "LOADING DATA";
					wrapper.appendChild(messageElement);
					return wrapper;
				}
			}
			)
			messageElement.innerHTML = "current menu not found";
			wrapper.appendChild(messageElement);
			return wrapper;
		}
		if (!this.dataNotification) {
			messageElement.innerHTML = "No data";
			wrapper.appendChild(messageElement);
			return wrapper;
		}
		// If this.dataNotification is not empty
		if (this.dataNotification) {
			if (this.config.menuSource == "Nutrislice"){
				console.log("days1: ", this.dataNotification.days);
				var days = [...(this.dataNotification.days || [])];
				//console.log(days);
				//Format the data to the screen
				if (this.dataNotification2) {
					console.log("days2: ", this.dataNotification2.days);
					console.log("week 2 has data");
					days = [
						...days,
						...(this.dataNotification2.days || [])
					];
					console.log("concat days: ", days);
				}
				const mapOfDays = this.getMapOfDaysNutrislice(days);
			} else {
				var month = this.dataNotification.month;
				var year = this.dataNotification.year;
				var items = [...(this.dataNotification.items || [])];
				items.forEach(function (item) {
					item.date = new Date(year, month -1, item.day);
				})
				if (this.dataNotification2) {
					console.log("week 2 has data");
					var month2 = this.dataNotification2.month;
					var year2 = this.dataNotification2.year;
					var items2 = [...(this.dataNotification2.items || [])];
					items2.forEach(function (item2) {
						item2.date = new Date(year2, month2 -1, item2.day);
					})
					items = [
						...items,
						...(items2 || [])
					];
				}
				mapOfDays = this.getMapOfDaysWebmenu(items);
			}
			console.log("mapOfDays" , mapOfDays);
			if ((mapOfDays || []).length > 0) {
				var tableElement = document.createElement("table");
				tableElement.className = this.config.tableClass;
				var tableRow = document.createElement("tr");
				mapOfDays.forEach(function (day) {
					var tableCell = document.createElement("td");
					var dayItem = document.createElement("u");
					if (day.activityDay){
						dayItem.innerHTML = day.dayOfWeek + "-" + day.activityDay;
					} else {
						dayItem.innerHTML = day.dayOfWeek;
					}
					tableCell.appendChild(dayItem);
					tableCell.appendChild(document.createElement("br"));
					var itemCount = 0;
					day.foodList.forEach(function (item) {
						if (itemCount < itemLimit || itemLimit == 0) {
							var foodItem = document.createElement("span");
							foodItem.innerHTML = item;
							tableCell.appendChild(foodItem);
							tableCell.appendChild(document.createElement("br"));
							itemCount++;
						}
					})
					tableRow.appendChild(tableCell);
				})
				tableElement.appendChild(tableRow);
				wrapper.appendChild(tableElement);
				//end Format response to screen
			}
			else {
				//API returned days but they have no food items to display
				console.log("API returned days but they have no food items to display")
				messageElement.innerHTML = "No data";
				wrapper.appendChild(messageElement);
				return wrapper;
			}
		
	}


		var wrapperDataNotification = document.createElement("div");
		// translations
		wrapperDataNotification.innerHTML = this.translate("UPDATE") + " : " + new Date();
		//wrapperDataNotification.innerHTML =  "Data" + ": " + this.result;
		wrapper.appendChild(wrapperDataNotification);


		return wrapper;
	},
	getWeekDay: function (dateString) {
		const date = new Date(dateString);
		if (this.config.weekdayShort ){
			var weekday = this.translate("WEEKDAYS_SHORT");
			return weekday[date.getDay()];
		}
		else {
			var weekday = this.translate("WEEKDAYS_LONG");
			return weekday[date.getDay()];
		}
		
		/*var weekday = new Array(7);
		weekday[6] = "Sunday";
		weekday[0] = "Monday";
		weekday[1] = "Tuesday";
		weekday[2] = "Wednesday";
		weekday[3] = "Thursday";
		weekday[4] = "Friday";
		weekday[5] = "Saturday";
		return weekday[date.getDay()];*/
	},
	getMapOfDaysNutrislice: function (days) {
		const mapOfDays = [];

		today = new Date();
		today.setDate(today.getDate() - 1);
		var showPast = this.config.showPast;
		for (key in Object.keys(days)) {
			var day = days[key];
			var date = new Date(day.date);
			if (day && day.date && (day.menu_items || []).length && (date >= today || showPast)) {
				var listOfFood = [];
				var dayObj = {dayOfWeek: this.getWeekDay(days[key].date)};
				for (itemKey in Object.keys(day.menu_items)) {
					var item = day.menu_items[itemKey];
					if (item.text) {
						if (item.text in this.config.dayText) {
							dayObj["activityDay"] = this.config.dayText[item.text];
						} else if (this.config.showMenuText) {
							listOfFood.push(item.text);
						}
					}
					if (item.food && item.food.name) {
						listOfFood.push(item.food.name);
					}
				}
				dayObj["foodList"] = listOfFood;
				//console.log("day added to mapOfDays", date);
				mapOfDays.push(dayObj);
				//mapOfDays[key] = listOfItems;
				if (Object.keys(mapOfDays).length >= this.config.daysToShow) {
					break;
				}
			}
		}
		return mapOfDays;
	},
	getMapOfDaysWebmenu: function (items) {
		const mapOfDays = [];

		today = new Date();
		today.setDate(today.getDate() - 1);
		if (this.config.showPast) {
			pastDate = today.getDate() - today.getDay();
		};
		const groupedMap = items.reduce((acc, item) => {
			const day = item.day;
			if (!acc[day]) {
				acc[day] = {
					day: day,
					dayOfWeek: this.getWeekDay(item.date),
					foodList: []
				};
			}
			acc[day].foodList.push(item.product.name);
			return acc;
		}, {});

		days = Object.values(groupedMap);

		for (key in Object.keys(days)) {
			day= days[key];
			var date = new Date(day.date);
			if (day && day.date && (day.foodList || []).length && (date >= today || (showPast && date >= pastDate))) {
				mapOfDays.push(day);
				//mapOfDays[key] = listOfItems;
				if (Object.keys(mapOfDays).length >= this.config.daysToShow) {
					break;
				}
			}
		}
		return mapOfDays;
	},


	getScripts: function () {
		return ["menuProvider.js"];
	},

	getStyles: function () {
		return [
			"MMM-nutrislice-menu.css",
		];
	},

	// Load translations files
	getTranslations: function () {
		//FIXME: This can be load a one file javascript definition
		return {
			en: "translations/en.json",
			es: "translations/es.json"
		};
	},

	// socketNotificationReceived from helper
	socketNotificationReceived: function (notification, payload) {
		//console.log(notification);
		if (notification === "NUTRISLICE_STARTED") {
		}
		else if (notification === "CURRENT_WEEK_MENU") {
			// set dataNotification for current week
			this.dataNotification = payload;
			console.log("start date 1: ", this.dataNotification.start_date);
			this.retryCnt = 0;
			this.sendSocketNotification("FETCH_NEXT_WEEK_MENU",this.menuProvider.getMenuData(false, true))
		}
		else if (notification === "NEXT_WEEK_MENU") {
			// set dataNotification for next week
			this.dataNotification2 = payload;
			console.log("start date 2: ", this.dataNotification2.start_date);
			this.retryCnt = 0;
			this.updateDom();
			this.scheduleUpdate();
		}
		else if (notification === "WEBMENU_STARTED") {
		}
		else if (notification === "WEBMENU_ID") {
			// set dataNotification for current week
			console.log("meal type: ", payload.name);
			this.retryCnt = 0;
			this.menuIdList = [];
			this.menuIdPayload = payload?.menus;
			this.updateDom();
			this.sendSocketNotification("FETCH_CURRENT_MONTH_MENU",this.menuIdList[0])
		}
		else if (notification === "CURRENT_MONTH_MENU") {
			// set dataNotification for current week
			this.dataNotification = payload;
			console.log("start month 1: ", this.dataNotification.month);
			this.retryCnt = 0;
			this.sendSocketNotification("FETCH_NEXT_MONTH_MENU",this.menuIdList[1])
		}
		else if (notification === "NEXT_MONTH_MENU") {
			// set dataNotification for next week
			this.dataNotification2 = payload;
			console.log("start month 2: ", this.dataNotification2.month);
			this.retryCnt = 0;
			this.updateDom();
			this.scheduleUpdate();
		}
		else if (notification === "STATUSERROR") {
			console.log(payload);
			this.retryCnt ++;
			this.scheduleUpdate(this.config.retryDelay);
		}
	}
});