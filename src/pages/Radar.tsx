import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Radar, Search, Plus, Trash2, MapPin, Eye, ChevronRight } from 'lucide-react'
import { useStore } from '@/store'
import type { RadarSetting } from '@/types'
import { cn } from '@/lib/utils'

const CITIES = ['上海', '北京', '成都', '广州', '深圳', '杭州']

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function RadarSweep() {
  return (
    <div className="relative w-48 h-48 mx-auto mb-6">
      <div className="absolute inset-0 rounded-full border border-garage-orange/20" />
      <div className="absolute inset-4 rounded-full border border-garage-orange/15" />
      <div className="absolute inset-8 rounded-full border border-garage-orange/10" />
      <div className="absolute inset-12 rounded-full border border-garage-orange/5" />
      <div className="absolute inset-0 w-full h-full" style={{ animation: 'radar-sweep 3s linear infinite' }}>
        <div
          className="absolute top-1/2 left-1/2 w-1/2 h-[2px] origin-left"
          style={{
            background: 'linear-gradient(90deg, #ff6a1a, transparent)',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 origin-left"
          style={{
            width: '50%',
            height: '0',
            borderTop: '40px solid transparent',
            borderRight: '80px solid #ff6a1a08',
            transform: 'translateY(-40px)',
          }}
        />
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-garage-orange animate-radar-pulse" />
      <style>{`
        @keyframes radar-sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default function RadarPage() {
  const navigate = useNavigate()
  const {
    radarSettings,
    radarMatches,
    teams,
    currentPlayerId,
    addRadarSetting,
    toggleRadarSetting,
    removeRadarSetting,
    markMatchAsRead,
    getTeamById,
  } = useStore()

  const [scriptName, setScriptName] = useState('')
  const [selectedCities, setSelectedCities] = useState<string[]>([])

  const myRadars = radarSettings.filter((r) => r.playerId === currentPlayerId)
  const myActiveRadars = myRadars.filter((r) => r.isActive)

  const myMatches = radarMatches.filter((m) =>
    myRadars.some((r) => r.id === m.radarId)
  )
  const sortedMatches = [...myMatches].sort((a, b) => {
    if (a.isRead !== b.isRead) return a.isRead ? 1 : -1
    return new Date(b.matchedAt).getTime() - new Date(a.matchedAt).getTime()
  })

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    )
  }

  const handleAddRadar = () => {
    if (!scriptName.trim() || selectedCities.length === 0) return
    const newSetting: RadarSetting = {
      id: `radar-${Date.now()}`,
      playerId: currentPlayerId,
      scriptName: scriptName.trim(),
      cities: selectedCities,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    addRadarSetting(newSetting)
    setScriptName('')
    setSelectedCities([])
  }

  const getUnreadCount = (radarId: string) =>
    radarMatches.filter((m) => m.radarId === radarId && !m.isRead).length

  const handleMatchClick = (radarId: string, teamId: string) => {
    markMatchAsRead(radarId, teamId)
    navigate(`/team/${teamId}`)
  }

  return (
    <div className="min-h-screen bg-garage-bg px-4 py-6 pb-20">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Radar className="w-7 h-7 text-garage-orange" />
            <h1 className="text-2xl font-black text-garage-text tracking-wider">找车雷达</h1>
          </div>
          <p className="text-sm text-garage-muted">设定你想打的限定本，有人发车时第一时间通知你</p>
        </div>

        <RadarSweep />

        <div className="glass-card p-5 space-y-4">
          <h2 className="section-title flex items-center gap-2">
            <Plus className="w-5 h-5 text-garage-orange" />
            新建雷达
          </h2>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-garage-muted" />
            <input
              type="text"
              value={scriptName}
              onChange={(e) => setScriptName(e.target.value)}
              placeholder="输入剧本名称"
              className="w-full bg-garage-surface border border-garage-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-garage-text placeholder:text-garage-muted focus:outline-none focus:border-garage-orange/50 transition-colors"
            />
          </div>

          <div>
            <p className="text-xs text-garage-muted mb-2">选择城市</p>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <button
                  key={city}
                  onClick={() => toggleCity(city)}
                  className={cn(
                    'px-3 py-1 rounded-md text-xs font-medium border transition-all duration-200',
                    selectedCities.includes(city)
                      ? 'neon-tag-orange'
                      : 'bg-garage-surface text-garage-muted border-garage-border hover:border-garage-muted'
                  )}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAddRadar}
            disabled={!scriptName.trim() || selectedCities.length === 0}
            className={cn(
              'btn-primary w-full',
              (!scriptName.trim() || selectedCities.length === 0) &&
                'opacity-40 cursor-not-allowed hover:scale-100 active:scale-100'
            )}
          >
            开启雷达
          </button>
        </div>

        <div>
          <h2 className="section-title mb-3">我的雷达</h2>
          {myRadars.length === 0 && (
            <p className="text-sm text-garage-muted text-center py-6">还没有设置雷达，快来添加一个吧</p>
          )}
          <div className="space-y-3">
            {myRadars.map((radar) => {
              const unread = getUnreadCount(radar.id)
              return (
                <motion.div
                  key={radar.id}
                  layout
                  className={cn(
                    'glass-card p-4 transition-all duration-300',
                    radar.isActive
                      ? 'border-garage-orange/40 shadow-[0_0_15px_#ff6a1a20]'
                      : 'opacity-50'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-base font-bold text-garage-text truncate">
                          {radar.scriptName}
                        </span>
                        {unread > 0 && (
                          <span className="bg-garage-orange text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                            {unread}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {radar.cities.map((city) => (
                          <span key={city} className="neon-tag-blue">
                            <MapPin className="w-3 h-3 inline mr-0.5" />
                            {city}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => toggleRadarSetting(radar.id)}
                        className={cn(
                          'relative w-10 h-5 rounded-full transition-colors duration-200',
                          radar.isActive ? 'bg-garage-orange' : 'bg-garage-border'
                        )}
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200',
                            radar.isActive ? 'translate-x-5' : 'translate-x-0.5'
                          )}
                        />
                      </button>
                      <button
                        onClick={() => removeRadarSetting(radar.id)}
                        className="p-1.5 text-garage-muted hover:text-garage-red transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        <div>
          <h2 className="section-title mb-3">匹配结果</h2>
          {sortedMatches.length === 0 && (
            <p className="text-sm text-garage-muted text-center py-6">暂无匹配结果，开启雷达等待发车</p>
          )}
          <div className="space-y-3">
            {sortedMatches.map((match) => {
              const team = getTeamById(match.teamId)
              if (!team) return null
              const radar = myRadars.find((r) => r.id === match.radarId)
              return (
                <motion.div
                  key={`${match.radarId}-${match.teamId}`}
                  layout
                  onClick={() => handleMatchClick(match.radarId, match.teamId)}
                  className={cn(
                    'glass-card p-4 cursor-pointer hover:border-garage-orange/40 transition-all duration-200',
                    !match.isRead && 'border-garage-orange/30 shadow-[0_0_10px_#ff6a1a10]'
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-garage-text truncate">
                          {team.scriptName}
                        </span>
                        {!match.isRead && (
                          <span className="neon-tag-orange text-[10px] whitespace-nowrap animate-pulse">
                            新匹配
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-garage-muted shrink-0 mt-0.5" />
                  </div>

                  <div className="flex items-center gap-3 text-xs text-garage-muted mb-2">
                    <span className="neon-tag-blue">
                      <MapPin className="w-3 h-3 inline mr-0.5" />
                      {team.city}
                    </span>
                    <span>{formatDate(team.startTime)}</span>
                    <span className="text-garage-orange font-medium">
                      缺{team.totalSlots - team.filledSlots}人
                    </span>
                  </div>

                  <p className="text-xs text-garage-muted flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {match.matchReason}
                  </p>

                  {radar && (
                    <p className="text-[10px] text-garage-muted/60 mt-1">
                      雷达：{radar.scriptName}
                    </p>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
