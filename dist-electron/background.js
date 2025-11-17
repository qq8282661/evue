var __commonJSMin = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports), __require = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof require < "u" ? require : e)[t] }) : e)(function(e) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function.");
}), require_background = /* @__PURE__ */ __commonJSMin((() => {
	var { app: e, BrowserWindow: n } = __require("electron"), r = __require("path"), i = process.env.NODE_ENV === "development";
	i && (process.platform === "win32" ? process.on("message", (t) => {
		t === "graceful-exit" && e.quit();
	}) : process.on("SIGTERM", () => {
		e.quit();
	}));
	var a;
	async function o() {
		a = new n({
			width: 1200,
			height: 800,
			webPreferences: {
				nodeIntegration: !1,
				contextIsolation: !0,
				preload: r.join(__dirname, "preload.js")
			}
		}), i ? (await a.loadURL("http://localhost:5173"), a.webContents.openDevTools()) : await a.loadFile("dist/index.html");
	}
	e.whenReady().then(o), e.on("window-all-closed", () => {
		process.platform !== "darwin" && e.quit();
	}), e.on("activate", () => {
		n.getAllWindows().length === 0 && o();
	});
}));
export default require_background();
