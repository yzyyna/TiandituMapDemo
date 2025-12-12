<template>
  <TdtMap :mapData="devices" />
</template>

<script setup>
import TdtMap from './components/TdtMap.vue'

const devices = [
  {
    id: '1',
    name: '设备A',
    longitude: 116.40769,
    latitude: 39.89945,
    windSpeed: 3.5
  },
  {
    id: '2',
    name: '设备B',
    longitude: 117.2,
    latitude: 39.1333,
    windSpeed: 2.1
  },
  { id: '3', name: '设备C', longitude: 118.0, latitude: 40.0, windSpeed: 4.0 }
]
</script>
