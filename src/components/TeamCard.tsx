import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clock, Store, Gauge, Target } from 'lucide-react'
import type { Team } from '@/types'
import { cn } from '@/lib/utils'

function formatStartTime(dateStr: string): string {
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${month}月${day}日 ${hours}:${minutes}`
}

function getScriptTypeClass(type: string) {
  if (type === '限定') return 'neon-tag-orange'
  if (type === '城限') return 'neon-tag-blue'
  return 'bg-garage-muted/30 text-garage-muted border border-garage-muted/30 px-2 py-0.5 rounded-md text-xs font-medium'
}

function getDifficultyColor(d: string) {
  if (d === '烧脑') return 'text-garage-red'
  if (d === '进阶') return 'text-garage-orange'
  return 'text-garage-green'
}

function getStatusDot(status: string) {
  if (status === '招募中') return 'bg-garage-green'
  if (status === '已满') return 'bg-garage-red'
  if (status === '已开') return 'bg-garage-blue'
  return 'bg-garage-muted'
}

interface TeamCardProps {
  team: Team
  isRadarMatch?: boolean
}

export default function TeamCard({ team, isRadarMatch }: TeamCardProps) {
  const navigate = useNavigate()
  const needCount = team.totalSlots - team.filledSlots

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={() => navigate(`/team/${team.id}`)}
      className={cn(
        'glass-card p-5 cursor-pointer transition-shadow duration-300',
        'hover:shadow-card-hover'
      )}
    >
      {isRadarMatch && (
        <div className="flex items-center gap-1 mb-3 text-garage-orange text-xs font-medium">
          <Target className="w-3.5 h-3.5" />
          <span>雷达匹配</span>
        </div>
      )}

      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-bold text-garage-text leading-tight mr-2">
          {team.scriptName}
        </h3>
        <span className={getScriptTypeClass(team.scriptType)}>
          {team.scriptType}
        </span>
      </div>

      <div className="flex items-baseline gap-1.5 mb-4">
        <span className="text-3xl font-black text-garage-orange">{needCount}</span>
        <span className="text-sm text-garage-muted">人待补</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {team.atmosphere.map((tag) => (
          <span
            key={tag}
            className="bg-garage-surface text-garage-muted text-xs px-2 py-0.5 rounded-md border border-garage-border/30"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="space-y-1.5 text-xs text-garage-muted">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>{team.city} · {team.district}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 shrink-0" />
          <span>{team.storeName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{formatStartTime(team.startTime)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-garage-border/30">
        <div className="flex items-center gap-1.5">
          <Gauge className={cn('w-3.5 h-3.5', getDifficultyColor(team.difficulty))} />
          <span className={cn('text-xs font-medium', getDifficultyColor(team.difficulty))}>
            {team.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={cn('w-2 h-2 rounded-full', getStatusDot(team.status))} />
          <span className="text-xs text-garage-muted">{team.status}</span>
        </div>
      </div>
    </motion.div>
  )
}
