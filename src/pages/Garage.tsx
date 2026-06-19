import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'
import { useStore } from '@/store'
import TeamCard from '@/components/TeamCard'

const CITIES = ['全部', '上海', '北京', '成都', '广州', '杭州', '深圳']
const SCRIPT_TYPES = ['全部', '限定', '城限', '盒装']
const TIME_RANGES = ['全部', '今天', '本周', '本月']

function isInTimeRange(startTime: string, range: string): boolean {
  if (range === '' || range === '全部') return true
  const start = new Date(startTime)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (range === '今天') {
    const endOfDay = new Date(today)
    endOfDay.setDate(endOfDay.getDate() + 1)
    return start >= today && start < endOfDay
  }
  if (range === '本周') {
    const dayOfWeek = today.getDay() || 7
    const startOfWeek = new Date(today)
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek + 1)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(endOfWeek.getDate() + 7)
    return start >= startOfWeek && start < endOfWeek
  }
  if (range === '本月') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    return start >= startOfMonth && start < endOfMonth
  }
  return true
}

export default function Garage() {
  const { teams, filters, setFilters, radarMatches, radarSettings, currentPlayerId } = useStore()

  const districts = useMemo(() => {
    if (!filters.city || filters.city === '全部') return []
    const set = new Set<string>()
    teams.forEach((t) => {
      if (t.city === filters.city) set.add(t.district)
    })
    return Array.from(set)
  }, [teams, filters.city])

  const radarTeamIds = useMemo(() => {
    const playerRadarIds = new Set(
      radarSettings
        .filter((rs) => rs.playerId === currentPlayerId)
        .map((rs) => rs.id)
    )
    const matched = radarMatches
      .filter((rm) => playerRadarIds.has(rm.radarId))
      .map((rm) => rm.teamId)
    return new Set(matched)
  }, [radarMatches, radarSettings, currentPlayerId])

  const filteredTeams = useMemo(() => {
    return teams.filter((t) => {
      if (filters.city && filters.city !== '全部' && t.city !== filters.city) return false
      if (filters.district && filters.district !== '全部' && t.district !== filters.district) return false
      if (filters.scriptType && filters.scriptType !== '全部' && t.scriptType !== filters.scriptType) return false
      if (filters.timeRange && filters.timeRange !== '全部' && !isInTimeRange(t.startTime, filters.timeRange)) return false
      return true
    })
  }, [teams, filters])

  function isFilterActive(filterValue: string, option: string) {
    if (option === '全部') return !filterValue
    return filterValue === option
  }

  function filterBtnClass(active: boolean) {
    return `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-garage-orange/20 text-garage-orange border border-garage-orange/40'
        : 'bg-garage-surface text-garage-muted border border-garage-border/50 hover:border-garage-muted/50'
    }`
  }

  function districtBtnClass(active: boolean) {
    return `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-garage-blue/20 text-garage-blue border border-garage-blue/40'
        : 'bg-garage-surface text-garage-muted border border-garage-border/50 hover:border-garage-muted/50'
    }`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="relative text-center py-12 mb-8">
        <div className="absolute inset-0 bg-glow-orange opacity-60" />
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-black text-garage-text tracking-wider mb-3">
            城内车库
          </h1>
          <p className="text-garage-muted text-lg">
            限定城限本车队，一键找靠谱车
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-8">
        <div className="flex flex-wrap gap-2">
          {CITIES.map((city) => (
            <button
              key={city}
              onClick={() => setFilters({ city: city === '全部' ? '' : city, district: '' })}
              className={filterBtnClass(isFilterActive(filters.city, city))}
            >
              {city}
            </button>
          ))}
        </div>

        {districts.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilters({ district: '' })}
              className={districtBtnClass(!filters.district)}
            >
              全部
            </button>
            {districts.map((d) => (
              <button
                key={d}
                onClick={() => setFilters({ district: d })}
                className={districtBtnClass(filters.district === d)}
              >
                {d}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {SCRIPT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setFilters({ scriptType: type === '全部' ? '' : type })}
              className={filterBtnClass(isFilterActive(filters.scriptType, type))}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {TIME_RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setFilters({ timeRange: range === '全部' ? '' : range })}
              className={filterBtnClass(isFilterActive(filters.timeRange, range))}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {filteredTeams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeams.map((team, index) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <TeamCard
                team={team}
                isRadarMatch={radarTeamIds.has(team.id)}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-garage-muted">
          <SearchX className="w-16 h-16 mb-4 opacity-40" />
          <p className="text-lg font-medium mb-1">没有找到匹配的车队</p>
          <p className="text-sm">试试调整筛选条件，或开启雷达自动匹配</p>
        </div>
      )}
    </div>
  )
}
