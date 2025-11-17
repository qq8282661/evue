import { contextBridge, ipcRenderer } from 'electron'

console.log('Preload script loaded!') // 启动时在开发者工具中检查是否看到这个

// 我们要暴露给渲染器（Vue 页面）的 API
contextBridge.exposeInMainWorld(
  // 1. API 的名称 (在 Vue 中将通过 window.electronApi 访问)
  'electronApi',

  // 2. 导出的 API 对象
  {
    // --- 从渲染器发送到主进程 ---

    /**
     * 示例：获取应用版本号
     * 这是一个 "invoke" 示例，它会等待主进程的异步回复
     */
    getVersion: () => ipcRenderer.invoke('get-app-version'),

    /**
     * 示例：发送一个通知
     * 这是一个 "send" 示例，单向发送
     */
    sendNotification: (message: string) => {
      ipcRenderer.send('notify', message)
    },

    // --- 从主进程接收消息 ---

    /**
     * 示例：监听主进程发来的消息
     * (比如主菜单的点击事件)
     */
    onMenuClick: (callback: (message: string) => void) => {
      // 我们安全地包装 ipcRenderer.on，只暴露我们想要的
      // 移除事件监听器以避免内存泄漏
      const listener = (_event: Electron.IpcRendererEvent, message: string) => callback(message)
      ipcRenderer.on('menu-action', listener)

      // 返回一个 "取消订阅" 函数，以便 Vue 组件销毁时调用
      return () => {
        ipcRenderer.removeListener('menu-action', listener)
      }
    },
  },
)
