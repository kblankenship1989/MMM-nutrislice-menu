/* Magic Mirror
 * Node Helper: MMM-nutrislice-menu
 *
 * By Blankenship Mirror 
 * MIT Licensed.
 */

var NodeHelper = require("node_helper");
const Log = require("logger");

module.exports = NodeHelper.create({

	// Override socketNotificationReceived method.

	/* socketNotificationReceived(notification, payload)
	 * This method is called when a socket notification arrives.
	 *
	 * argument notification string - The identifier of the noitication.
	 * argument payload mixed - The payload of the notification.
	 */

	start: function() {
		Log.log("====================== Starting node_helper for module [" + this.name + "]");
	},

	getNutrisliceData: function(notification, myUrl) {
		//myUrl = "https://pleasantvalley.nutrislice.com/menu/api/weeks/school/elementary/menu-type/lunch/2021/02/21/?format=json";

		fetch(myUrl)
			.then(NodeHelper.checkFetchStatus)
			.then((response) => response.json())
			.then((jsonResponse) => {
				Log.log(this.name + 'notification = ' + notification);
				if (notification == "FETCH_CURRENT_WEEK_MENU"){
					this.sendSocketNotification("CURRENT_WEEK_MENU", jsonResponse);
				}
				else if (notification == "FETCH_NEXT_WEEK_MENU"){
					this.sendSocketNotification("NEXT_WEEK_MENU", jsonResponse);
				}
			})
			.catch((err) => {
				Log.log(this.name + 'request error = ' + err);
				this.sendSocketNotification("STATUSERROR", err);
			});

		// request({
		// 	url: myUrl,
		// 	method: "GET"
		// 	//headers: { 'RNV_API_TOKEN': this.config.apiKey }
		// }, function (error, response, body) {
		// 	Log.log(this.name + ' request response for ' + myUrl + ': ' + JSON.stringify(response));
		// 	if (!error && response.statusCode == 200) {
		// 		if (notification == "FETCH_CURRENT_WEEK_MENU"){
		// 			this.sendSocketNotification("CURRENT_WEEK_MENU", body);
		// 		}
		// 		else if (notification == "FETCH_NEXT_WEEK_MENU"){
		// 			this.sendSocketNotification("NEXT_WEEK_MENU", body);
		// 		}
		// 	} else {
		// 		this.sendSocketNotification("STATUSERROR", error);
		// 	}
		// });
	},
	
	getWebMenuData: function(notification, myMenuId) {
		const URL = "https://api.schoolnutritionandfitness.com/graphql";
		const query = `
			query getMenu($menuId:String!) {
			menu(id: $menuId) {
				id
				bg
				weeksForCycle
				weekLength
				isTwoPages
				month
				year
				cachedFontSize
				wrapping
				menuType {
				id
				name
				formats
				listMenuIDs
				sitePaths {
					sites {
					id
					name
					}
				}
				}
				items {
				day
				product {
					name
				}
				}
				previousMonthPublished {
				id
				}
				nextMonthPublished {
				id
				}
			}
			}`;



		fetch(URL, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({
				'query': query,
				'variables' : {
					'menuId': myMenuId
				}
			})
		})
			.then(NodeHelper.checkFetchStatus)
			.then((response) => response.json())
			.then((jsonResponse) => {
				Log.log(this.name + 'notification = ' + notification);

				if (notification == "FETCH_CURRENT_MONTH_MENU"){
					this.sendSocketNotification("CURRENT_MONTH_MENU", jsonResponse);
				}
				else if (notification == "FETCH_NEXT_MONTH_MENU"){
					this.sendSocketNotification("NEXT_MONTH_MENU", jsonResponse);
				}
			})
			.catch((err) => {
				Log.log(this.name + 'request error = ' + err);
				this.sendSocketNotification("STATUSERROR", err);
			});

	},
	
	getWebMenuId: function(notification, myUrl) {
		//myUrl = "https://pleasantvalley.nutrislice.com/menu/api/weeks/school/elementary/menu-type/lunch/2021/02/21/?format=json";

		fetch(myUrl)
			.then(NodeHelper.checkFetchStatus)
			.then((response) => response.json())
			.then((jsonResponse) => {
				Log.log(this.name + 'notification = ' + notification);
				//get menus list of ids for current and next month
				//menus: 
					//0: {_id: {$id: "6a4bbb017519744b055c6967"}, year: 2026, month: 7, weekLength: 5, site_code: "31601",…}
					//1: {_id: {$id: "6a8596cb8b36811c6d4d8391"}, year: 2026, month: 8, weekLength: 5,…}
				this.sendSocketNotification("WEBMENU_ID", jsonResponse);
			})
			.catch((err) => {
				Log.log(this.name + 'request error = ' + err);
				this.sendSocketNotification("STATUSERROR", err);
			});

	},

	socketNotificationReceived: function(notification, payload) {
		Log.log(this.name + " has received notification: " + notification);
		if ((notification === "FETCH_CURRENT_WEEK_MENU" || notification === "FETCH_NEXT_WEEK_MENU")) {
			this.sendSocketNotification("NUTRISLICE_STARTED", true);
			this.getNutrisliceData(notification, payload);
		}
		if ((notification === "FETCH_WEBMENU_ID")) {
			this.sendSocketNotification("WEBMENU_STARTED", true);
			this.getWebMenuId(notification, payload);
		}
		if ((notification === "FETCH_CURRENT_MONTH_MENU" || notification === "FETCH_NEXT_MONTH_MENU")) {
			this.sendSocketNotification("WEBMENU_MONTH_STARTED", true);
			this.getWebMenuData(notification, payload);
		}
	},
});
