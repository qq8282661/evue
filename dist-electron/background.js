var __commonJSMin = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, { get: (a, b) => (typeof require !== "undefined" ? require : a)[b] }) : x)(function(x) {
	if (typeof require !== "undefined") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + x + "\" in an environment that doesn't expose the `require` function.");
});
var require_background = /* @__PURE__ */ __commonJSMin((() => {
	var { app, BrowserWindow, ipcMain, Notification, Menu } = __require("electron");
	var path = __require("path");
	var isDev = process.env.NODE_ENV === "development";
	if (isDev) if (process.platform === "win32") process.on("message", (data) => {
		if (data === "graceful-exit") app.quit();
	});
	else process.on("SIGTERM", () => {
		app.quit();
	});
	var mainWindow;
	async function createWindow() {
		mainWindow = new BrowserWindow({
			width: 1200,
			height: 800,
			webPreferences: {
				nodeIntegration: false,
				contextIsolation: true,
				preload: path.join(__dirname, "preload.cjs")
			}
		});
		if (isDev) {
			await mainWindow.loadURL("http://localhost:5173");
			mainWindow.webContents.openDevTools();
		} else await mainWindow.loadFile("dist/index.html");
	}
	ipcMain.handle("get-app-version", () => {
		console.log("Main process received: get-app-version");
		return app.getVersion();
	});
	ipcMain.on("notify", (event, message) => {
		console.log("Main process received notification:", message);
		new Notification({
			title: "通知",
			body: message
		}).show();
	});
	function sendMenuActionToRenderer() {
		BrowserWindow.getAllWindows().forEach((win) => {
			win.webContents.send("menu-action", "User clicked \"About\"");
		});
	}
	var menuTemplate = [{
		label: "我的应用",
		submenu: [{
			label: "退出",
			role: "quit"
		}]
	}, {
		label: "帮助",
		submenu: [{
			label: "关于",
			click: () => {
				console.log("用户点击了 \"关于\" 菜单");
				sendMenuActionToRenderer("User clicked \"About\"");
			}
		}, {
			label: "发送测试消息",
			click: () => {
				sendMenuActionToRenderer("This is a test message!");
			}
		}]
	}];
	app.whenReady().then(() => {
		createWindow();
		const menu = Menu.buildFromTemplate(menuTemplate);
		Menu.setApplicationMenu(menu);
	});
	app.on("window-all-closed", () => {
		if (process.platform !== "darwin") app.quit();
	});
	app.on("activate", () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
}));
export default require_background();
