import { MAP, mapTheme } from '../render/palette'

/** One look for the whole app: page CSS variables + the junction map colours. */
export interface Theme {
  id: string
  name: string
  description: string
  dark: boolean
  vars: Record<string, string>
  map: Partial<typeof MAP>
}

const PAPER_MAP = { ...MAP }

export const THEMES: Theme[] = [
  {
    id: 'paper',
    name: 'Paper',
    description: 'Light and calm, the default',
    dark: false,
    vars: {},
    map: PAPER_MAP,
  },
  {
    id: 'graphite',
    name: 'Graphite',
    description: 'Dark grey, easy on the eyes',
    dark: true,
    vars: {
      '--accent': '#5b8cff', '--accent-soft': '#1f2a44', '--fixed': '#7d838d',
      '--ink': '#eceef1', '--ink-2': '#a7adb6', '--ink-3': '#7d838d',
      '--bg': '#121315', '--card': '#1b1d20', '--line': '#2c2f34', '--sunk': '#232529',
      '--shadow': '0 1px 2px rgba(0,0,0,.4)',
    },
    map: {
      ground: '#25272b', block: '#1e2023', building: '#2a2d31', kerb: '#33363b', tree: '#2f3a2c', treeEdge: '#3a4636',
      asphalt: '#2f3236', box: '#35383d', marking: '#c9cbcf', pole: '#5a5f67',
      card: '#1b1d20', line: '#2c2f34', ink: '#eceef1', ink2: '#a7adb6',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Deep navy, like a control room',
    dark: true,
    vars: {
      '--accent': '#4aa3ff', '--accent-soft': '#16304d', '--fixed': '#7b8798',
      '--ink': '#e8eef6', '--ink-2': '#9fb0c4', '--ink-3': '#71839a',
      '--bg': '#0c1420', '--card': '#121c2b', '--line': '#223146', '--sunk': '#172435',
      '--shadow': '0 1px 2px rgba(0,0,0,.45)',
    },
    map: {
      ground: '#18273a', block: '#132031', building: '#1d2c40', kerb: '#25374d', tree: '#1f3a35', treeEdge: '#2a4a44',
      asphalt: '#262d37', box: '#2c343f', marking: '#c3ccd8', pole: '#4f5d70',
      card: '#121c2b', line: '#223146', ink: '#e8eef6', ink2: '#9fb0c4',
    },
  },
  {
    id: 'sand',
    name: 'Sand',
    description: 'Warm beige, printed-map feel',
    dark: false,
    vars: {
      '--accent': '#b5541f', '--accent-soft': '#f6e6d9', '--fixed': '#9a8f80',
      '--ink': '#2a241d', '--ink-2': '#6b6156', '--ink-3': '#9a8f80',
      '--bg': '#f3ece0', '--card': '#fffaf2', '--line': '#e6dccb', '--sunk': '#efe6d6',
    },
    map: {
      ground: '#ece2d1', block: '#e2d6c1', building: '#d9ccb4', kerb: '#d4c6ad', tree: '#b8c09a', treeEdge: '#a6ae86',
      asphalt: '#45403a', box: '#4c4640', marking: '#f6f0e4', pole: '#9a8f80',
      card: '#fffaf2', line: '#e6dccb', ink: '#2a241d', ink2: '#6b6156',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Light with a green accent',
    dark: false,
    vars: {
      '--accent': '#1f7a4d', '--accent-soft': '#e1f0e7', '--fixed': '#8a948e',
      '--ink': '#17201b', '--ink-2': '#56625b', '--ink-3': '#8a948e',
      '--bg': '#eef2ee', '--card': '#ffffff', '--line': '#dce4de', '--sunk': '#e8eee9',
    },
    map: {
      ground: '#e2e8e1', block: '#d3ddd2', building: '#c8d3c7', kerb: '#c3cfc2', tree: '#9fb894', treeEdge: '#8ba880',
      asphalt: '#394039', box: '#404840', marking: '#f0f3ef', pole: '#8a948e',
      card: '#ffffff', line: '#dce4de', ink: '#17201b', ink2: '#56625b',
    },
  },
]

const STORAGE_KEY = 'smartflow.theme'
const appliedVars = new Set<string>()

export function applyTheme(id: string) {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0]
  const root = document.documentElement
  for (const key of appliedVars) root.style.removeProperty(key)
  appliedVars.clear()
  for (const [key, value] of Object.entries(theme.vars)) {
    root.style.setProperty(key, value)
    appliedVars.add(key)
  }
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  root.dataset.theme = theme.id
  Object.assign(MAP, PAPER_MAP, theme.map)
  mapTheme.version += 1
  try {
    localStorage.setItem(STORAGE_KEY, theme.id)
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
  return theme.id
}

export function savedThemeId(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? 'paper'
  } catch {
    return 'paper'
  }
}
