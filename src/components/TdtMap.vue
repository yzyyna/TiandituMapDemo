<template>
  <div class="map-wrapper">
    <!-- 搜索框 -->
    <div class="search-bar">
      <input
        v-model="searchKeyword"
        type="text"
        placeholder="请输入地名搜索"
        @keyup.enter="searchLocation"
      />
      <button @click="searchLocation">搜索</button>
    </div>

    <!-- 地图容器 -->
    <div id="tdt-map" class="map-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, defineExpose } from 'vue'
import loadTMap from '@/utils/loadTMap'

const props = defineProps({
  mapData: {
    type: Array,
    default: () => []
  }
})

const T_KEY = 'dffd66ff11747b5b41cca6c35fb86ef7'
let mapInstance = null
let markers = []

const searchKeyword = ref('')

// 初始化地图
const initMap = async () => {
  await loadTMap(T_KEY)
  mapInstance = new window.T.Map('tdt-map')
  mapInstance.centerAndZoom(new window.T.LngLat(116.40769, 39.89945), 5)
  mapInstance.enableScrollWheelZoom()

  if (props.mapData.length) {
    renderMarkers(props.mapData)
  }
}

// 渲染标记点
const renderMarkers = (data) => {
  if (!mapInstance) return
  mapInstance.clearOverLays()
  markers = []

  let firstInfoWindow = null
  let firstPoint = null

  data.forEach((item, index) => {
    const lng = item.longitude
    const lat = item.latitude
    if (!lng || !lat) return

    const point = new window.T.LngLat(lng, lat)
    const marker = new window.T.Marker(point)
    mapInstance.addOverLay(marker)
    markers.push(marker)

    const infoContent = `
      <div style="line-height:1.5;">
        <strong style="font-size:14px;">${item.name}</strong><br/>
        经度: ${point.getLng().toFixed(6)}<br/>
        纬度: ${point.getLat().toFixed(6)}<br/>
        风速: ${item.windSpeed || '-'} m/s
      </div>
    `
    const infoWindow = new window.T.InfoWindow(infoContent, {
      offset: new window.T.Point(0, -20)
    })

    marker.addEventListener('click', () => {
      mapInstance.openInfoWindow(infoWindow, point)
      console.log('跳转到设备详情:', item.id)
    })

    if (index === 0) {
      firstInfoWindow = infoWindow
      firstPoint = point
    }
  })

  if (markers.length > 0) {
    const points = markers.map((m) => m.getLngLat())
    mapInstance.setViewport(points)
    const zoom = mapInstance.getZoom()
    if (zoom > 15) mapInstance.setZoom(15)
  }

  if (firstInfoWindow && firstPoint) {
    mapInstance.openInfoWindow(firstInfoWindow, firstPoint)
  }
}

// 搜索定位
const searchLocation = () => {
  if (!searchKeyword.value) return
  const localSearch = new window.T.LocalSearch(mapInstance, {
    onSearchComplete: (result) => {
      console.log('%c ✨ result ✨ ', 'color:#0ff;', result)
      if (result.getCount() > 0) {
        const poi = result.getArea()
        const pointArr = poi.lonlat.split(',')
        console.log('%c ✨ poi ✨ ', 'color:#0ff;', poi)
        const point = new window.T.Point(
          Number(pointArr[0]),
          Number(pointArr[1])
        )
        console.log('%c ✨ point ✨ ', 'color:#0ff;', point)
        mapInstance.centerAndZoom(
          new window.T.LngLat(pointArr[0], pointArr[1]),
          24
        )
        const infoWindow = new window.T.InfoWindow(`
          <div>
            <strong>${poi.name}</strong><br/>
            地址: ${poi.address || '未知'}
          </div>
        `)
        mapInstance.openInfoWindow(infoWindow, point)
      } else {
        alert('未找到相关位置')
      }
    }
  })
  localSearch.search(searchKeyword.value)
}

watch(
  () => props.mapData,
  (newVal) => {
    renderMarkers(newVal)
  },
  { deep: true }
)

onMounted(() => {
  initMap()
})

defineExpose({
  renderMarkers,
  searchLocation
})
</script>

<style scoped>
.map-wrapper {
  position: relative;
  width: 100%;
  height: 90%;
}
.search-bar {
  height: 10%;
  background: white;
  padding: 5px;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}
.search-bar input {
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 3px;
}
.search-bar button {
  margin-left: 5px;
  padding: 4px 10px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}
.map-container {
  width: 100%;
  height: 100%;
  min-height: 500px;
}
</style>
