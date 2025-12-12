// 动态加载天地图脚本
export default function loadTMap(key) {
  return new Promise((resolve, reject) => {
    if (window.T) {
      resolve(window.T)
      return
    }
    const script = document.createElement('script')
    script.src = `http://api.tianditu.gov.cn/api?v=4.0&tk=${key}`
    script.onload = () => resolve(window.T)
    script.onerror = reject
    document.head.appendChild(script)
  })
}
