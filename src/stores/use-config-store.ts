// Configuration store for MQTT broker, room, and encryption settings
import { create } from 'zustand'

export interface RoomConfig {
  broker: string
  room: string
  secret: string
}

interface ConfigStore {
  config: RoomConfig
  connected: boolean
  peerCount: number
  
  setConfig: (config: RoomConfig) => void
  setConnected: (connected: boolean) => void
  setPeerCount: (count: number) => void
  isDefaultKey: () => boolean
}

const DEFAULT_CONFIG: RoomConfig = {
  broker: 'wss://test.mosquitto.org:8081/mqtt',
  room: 'default-room',
  secret: 'MZXW6YTBOI======'  // base32 for "foobar"
}

// Load config from localStorage
function loadConfig(): RoomConfig {
  try {
    const stored = localStorage.getItem('roomConfig')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch {}
  return DEFAULT_CONFIG
}

export const useConfigStore = create<ConfigStore>((set, get) => ({
  config: loadConfig(),
  connected: false,
  peerCount: 0,

  setConfig: (config) => {
    set({ config })
    localStorage.setItem('roomConfig', JSON.stringify(config))
  },

  setConnected: (connected) => set({ connected }),

  setPeerCount: (count) => set({ peerCount: count }),

  isDefaultKey: () => {
    return get().config.secret === DEFAULT_CONFIG.secret
  }
}))

export { DEFAULT_CONFIG }

