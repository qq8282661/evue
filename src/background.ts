import { app, BrowserWindow, ipcMain, Notification, Menu } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isDev = process.env.NODE_ENV === 'development'

// 热重载
if (isDev) {
  if (process.platform === 'win32') {
    process.on('message', (data) => {
      if (data === 'graceful-exit') {
        app.quit()
      }
    })
  } else {
    process.on('SIGTERM', () => {
      app.quit()
    })
  }
}

let mainWindow

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  if (isDev) {
    await mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    await mainWindow.loadFile('dist/index.html')
  }
}

// 响应 'get-app-version'
ipcMain.handle('get-app-version', () => {
  console.log('Main process received: get-app-version')
  return app.getVersion() // 返回应用版本
})

// 响应 'notify'
ipcMain.on('notify', (event, message) => {
  // 修复中文乱码问题
  console.log('Main process received notification:', message)
  // 在操作系统中显示一个通知
  new Notification({
    title: '通知',
    body: message,
  }).show()
})

// 示例：从主进程主动发送消息 (例如，当用户点击了顶层菜单)
// (这是一个假设的函数，您可以在菜单项的 'click' 事件中调用它)
function sendMenuActionToRenderer(message: string) {
  // 查找所有窗口并发送
  BrowserWindow.getAllWindows().forEach((win) => {
    win.webContents.send('menu-action', message)
  })
}

const menuTemplate: Electron.MenuItemConstructorOptions[] = [
  {
    label: '我的应用',
    submenu: [{ label: '退出', role: 'quit' }],
  },
  {
    label: '帮助',
    submenu: [
      {
        label: '关于',
        // 3. 这就是关键：在 click 事件中调用您的函数
        click: () => {
          console.log('用户点击了 "关于" 菜单')
          // 调用函数，发送消息到 Vue 页面
          sendMenuActionToRenderer('User clicked "About"')
        },
      },
      {
        label: '发送测试消息',
        click: () => {
          sendMenuActionToRenderer('This is a test message!')
        },
      },
    ],
  },
]

app.whenReady().then(() => {
  createWindow() // 创建您的窗口

  const menu = Menu.buildFromTemplate(menuTemplate)
  Menu.setApplicationMenu(menu)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
