let electron = require("electron");
console.log("Preload script loaded!");
electron.contextBridge.exposeInMainWorld("electronApi", {
	getVersion: () => electron.ipcRenderer.invoke("get-app-version"),
	sendNotification: (message) => {
		electron.ipcRenderer.send("notify", message);
	},
	onMenuClick: (callback) => {
		const listener = (_event, message) => callback(message);
		electron.ipcRenderer.on("menu-action", listener);
		return () => {
			electron.ipcRenderer.removeListener("menu-action", listener);
		};
	}
});
