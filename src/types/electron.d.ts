// Electron API 类型定义
export interface ElectronApi {
  /**
   * 获取应用版本号
   */
  getVersion: () => Promise<string>

  /**
   * 发送通知
   */
  sendNotification: (message: string) => void

  /**
   * 监听菜单点击事件
   * @param callback 回调函数
   * @returns 清理函数
   */
  onMenuClick: (callback: (message: string) => void) => () => void
}

// 扩展Window接口，添加electronApi属性
declare global {
  interface Window {
    electronApi: ElectronApi
  }
}
