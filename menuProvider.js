const MenuProvider = Class.extend({
	// Menu Provider Properties
	providerName: null,
	defaults: {},

	// The following properties have accessor methods.
	// Try to not access them directly.
	currentMenuObject: null,


	// The following properties will be set automatically.
	// You do not need to overwrite these properties.
	config: null,
	delegate: null,

	// Menu Provider Methods
	// All the following methods can be overwritten, although most are good as they are.

	// Called when a Menu provider is initialized.
	init: function (config) {
		this.config = config;
		Log.info(`Menu provider: ${this.providerName} initialized.`);
	},

	// Called to set the config, this config is the same as the Menu module's config.
	setConfig: function (config) {
		this.config = config;
		Log.info(`Menu provider: ${this.providerName} config set.`, this.config);
	},

	// Called when the Menu provider is about to start.
	start: function () {
		Log.info(`Menu provider: ${this.providerName} started.`);
	},
    buildBaseEndpoint: function () {

		/*
		websiteUrl = "https://pleasantvalley.nutrislice.com/menu/elementary/lunch/"
		ApiUrl = "https://pleasantvalley.api.nutrislice.com/menu/api/weeks/school/elementary/menu-type/lunch/2021/02/21/?format=json";
		*/
		const websiteUrl = this.config.nutrisliceEndpoint;
		const regExExtractUrl = /https:\/\/(.+)\.nutrislice\.com\/m\w*\/(.+)\/(.+)\//;
		const match = websiteUrl.match(regExExtractUrl);
		if ((match || []).length == 4) {
			const baseUrl = `https://${match[1]}.api.nutrislice.com/menu/api/weeks/school/${match[2]}/menu-type/${match[3]}`;
			return baseUrl;
		}
		return "";

	},
	setNutrisliceEndpoint: function (date) {
		const endpoint = "";
		const baseUrl = this.buildBaseEndpoint();
		endpoint = `${baseUrl}/${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}/?format=json`;
		return endpoint;
	},
	setWebMenuEndpoint: function () {
		const endpoint = "";
		// GET www.schoolnutritionandfitness.com/webmenus2/api/menutypeController.php/show?_id=6a4bb45199c2cb197d6071d1
		// POST https://api.schoolnutritionandfitness.com/graphql
		const websiteUrl = "www.schoolnutritionandfitness.com/webmenus2";
		endpoint = `${websiteUrl}/api/menutypeController.php/show?_id=${this.config.webMenuId}`;
		return endpoint;
	},
	getMenuData: function (current, nutrislice) {
		
		// the data if load
		// send endpoint back to send notification to helper
		const currentDate = new Date();
		if (nutrislice){
			const nextWeekDate = new Date();
			nextWeekDate.setDate(currentDate.getDate()+7)
			if (current) {
				const endpoint = this.setNutrisliceEndpoint(currentDate);
				console.log("FETCH_CURRENT_WEEK_MENU endpoint: " + endpoint);
				return(endpoint);
			} else {
				const endpoint = this.setNutrisliceEndpoint(nextWeekDate);
				console.log("FETCH_NEXT_WEEK_MENU endpoint: " + endpoint);
				return(endpoint);
			}
		} else {
				const endpoint = this.setWebMenuEndpoint();
				console.log("FETCH_WEBMENU_ID endpoint: " + endpoint);
				return(endpoint);
		}
	}
});



/**
 * Static method to initialize a new Menu provider.
 *
 * @param {object} delegate The Menu module
 * @returns {object} The new Menu provider
 */
MenuProvider.initialize = function (delegate) {

	const provider = new MenuProvider();
	const config = Object.assign({}, provider.defaults, delegate.config);

	provider.delegate = delegate;
	provider.setConfig(config);

	return provider;
};