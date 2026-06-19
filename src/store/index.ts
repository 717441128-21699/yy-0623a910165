import { create } from 'zustand'
import type {
  Team,
  Player,
  Script,
  Application,
  RadarSetting,
  RadarMatch,
  Filters,
  ApplicationStatus,
} from '@/types'
import {
  teams as initialTeams,
  players as initialPlayers,
  scripts as initialScripts,
  applications as initialApplications,
  radarSettings as initialRadarSettings,
  radarMatches as initialRadarMatches,
} from '@/data'

interface StoreState {
  teams: Team[]
  players: Player[]
  scripts: Script[]
  applications: Application[]
  radarSettings: RadarSetting[]
  radarMatches: RadarMatch[]
  currentPlayerId: string
  filters: Filters

  addTeam: (team: Team) => void
  updateTeam: (id: string, partial: Partial<Team>) => void
  getTeamById: (id: string) => Team | undefined

  getPlayerById: (id: string) => Player | undefined

  submitApplication: (application: Application) => void
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void

  addRadarSetting: (setting: RadarSetting) => void
  toggleRadarSetting: (id: string) => void
  removeRadarSetting: (id: string) => void

  addRadarMatch: (match: RadarMatch) => void
  markMatchAsRead: (radarId: string, teamId: string) => void

  setFilters: (partial: Partial<Filters>) => void
}

const useStore = create<StoreState>((set, get) => ({
  teams: initialTeams,
  players: initialPlayers,
  scripts: initialScripts,
  applications: initialApplications,
  radarSettings: initialRadarSettings,
  radarMatches: initialRadarMatches,
  currentPlayerId: 'player-001',
  filters: {
    city: '',
    district: '',
    scriptType: '',
    timeRange: '',
  },

  addTeam: (team) => set((state) => ({ teams: [...state.teams, team] })),

  updateTeam: (id, partial) =>
    set((state) => ({
      teams: state.teams.map((t) => (t.id === id ? { ...t, ...partial } : t)),
    })),

  getTeamById: (id) => get().teams.find((t) => t.id === id),

  getPlayerById: (id) => get().players.find((p) => p.id === id),

  submitApplication: (application) =>
    set((state) => ({ applications: [...state.applications, application] })),

  updateApplicationStatus: (id, status) =>
    set((state) => ({
      applications: state.applications.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    })),

  addRadarSetting: (setting) =>
    set((state) => ({ radarSettings: [...state.radarSettings, setting] })),

  toggleRadarSetting: (id) =>
    set((state) => ({
      radarSettings: state.radarSettings.map((rs) =>
        rs.id === id ? { ...rs, isActive: !rs.isActive } : rs
      ),
    })),

  removeRadarSetting: (id) =>
    set((state) => ({
      radarSettings: state.radarSettings.filter((rs) => rs.id !== id),
    })),

  addRadarMatch: (match) =>
    set((state) => ({ radarMatches: [...state.radarMatches, match] })),

  markMatchAsRead: (radarId, teamId) =>
    set((state) => ({
      radarMatches: state.radarMatches.map((rm) =>
        rm.radarId === radarId && rm.teamId === teamId
          ? { ...rm, isRead: true }
          : rm
      ),
    })),

  setFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),
}))

export { useStore }
export default useStore
