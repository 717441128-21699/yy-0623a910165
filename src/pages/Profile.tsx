import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  User,
  Star,
  Gamepad2,
  Car,
  Users,
  AlertTriangle,
  ChevronRight,
  MessageSquare,
  Clock,
} from 'lucide-react'
import { useStore } from '@/store'
import type { ApplicationStatus } from '@/types'
import { cn } from '@/lib/utils'

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

function formatShortDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            sizeClass,
            i <= Math.floor(rating)
              ? 'text-garage-yellow fill-garage-yellow'
              : i - 0.5 <= rating
                ? 'text-garage-yellow fill-garage-yellow/50'
                : 'text-garage-border'
          )}
        />
      ))}
    </div>
  )
}

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; className: string }> = {
  待审核: { label: '待审核', className: 'bg-garage-yellow/15 text-garage-yellow border-garage-yellow/30' },
  已通过: { label: '已通过', className: 'bg-garage-green/15 text-garage-green border-garage-green/30' },
  已拒绝: { label: '已拒绝', className: 'bg-garage-red/15 text-garage-red border-garage-red/30' },
  候补: { label: '候补', className: 'bg-garage-blue/15 text-garage-blue border-garage-blue/30' },
}

const TEAM_STATUS_STYLES: Record<string, string> = {
  招募中: 'bg-garage-green/15 text-garage-green border-garage-green/30',
  已满: 'bg-garage-yellow/15 text-garage-yellow border-garage-yellow/30',
  已开: 'bg-garage-blue/15 text-garage-blue border-garage-blue/30',
  已取消: 'bg-garage-red/15 text-garage-red border-garage-red/30',
}

type TabKey = 'joined' | 'organized'

export default function ProfilePage() {
  const navigate = useNavigate()
  const {
    currentPlayerId,
    getPlayerById,
    teams,
    applications,
  } = useStore()

  const [activeTab, setActiveTab] = useState<TabKey>('joined')

  const player = getPlayerById(currentPlayerId)

  if (!player) {
    return (
      <div className="min-h-screen bg-garage-bg flex items-center justify-center">
        <div className="text-center space-y-3">
          <User className="w-12 h-12 text-garage-muted mx-auto" />
          <p className="text-garage-muted">未找到玩家信息</p>
        </div>
      </div>
    )
  }

  const joinedTeams = teams.filter((t) =>
    t.members.some((m) => m.playerId === currentPlayerId)
  )
  const organizedTeams = teams.filter((t) => t.organizerId === currentPlayerId)
  const myApplications = applications.filter(
    (a) => a.playerId === currentPlayerId
  )

  const currentTabTeams = activeTab === 'joined' ? joinedTeams : organizedTeams

  return (
    <div className="min-h-screen bg-garage-bg px-4 py-6 pb-20">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={player.avatar}
                alt={player.nickname}
                className="w-16 h-16 rounded-full object-cover border-2 border-garage-orange"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-garage-green rounded-full border-2 border-garage-card" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-garage-text truncate">
                {player.nickname}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <StarRating rating={player.rating} size="sm" />
                <span className="text-sm text-garage-yellow font-medium">
                  {player.rating}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-garage-surface rounded-lg p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-garage-muted mb-1">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span className="text-[10px]">总场次</span>
              </div>
              <span className="text-lg font-bold text-garage-text">{player.totalGames}</span>
            </div>
            <div className="bg-garage-surface rounded-lg p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-garage-muted mb-1">
                <Car className="w-3.5 h-3.5" />
                <span className="text-[10px]">发车次数</span>
              </div>
              <span className="text-lg font-bold text-garage-text">{player.teamsOrganized}</span>
            </div>
            <div className="bg-garage-surface rounded-lg p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-garage-muted mb-1">
                <Users className="w-3.5 h-3.5" />
                <span className="text-[10px]">加入车队</span>
              </div>
              <span className="text-lg font-bold text-garage-text">{player.teamsJoined}</span>
            </div>
          </div>

          {player.noShowCount > 0 && (
            <div className="flex items-center gap-2 bg-garage-red/10 border border-garage-red/20 rounded-lg px-3 py-2">
              <AlertTriangle className="w-4 h-4 text-garage-red shrink-0" />
              <span className="text-sm text-garage-red font-medium">
                放鸽子 {player.noShowCount} 次
              </span>
            </div>
          )}

          {player.playStyles.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {player.playStyles.map((style) => (
                <span key={style} className="neon-tag-orange">{style}</span>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="section-title mb-3">我的车队</h2>
          <div className="relative mb-4">
            <div className="flex gap-0">
              {(['joined', 'organized'] as TabKey[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex-1 py-2.5 text-sm font-medium text-center transition-colors relative',
                    activeTab === tab ? 'text-garage-orange' : 'text-garage-muted hover:text-garage-text'
                  )}
                >
                  {tab === 'joined' ? '我加入的' : '我发起的'}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="teamTabUnderline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-garage-orange rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-px bg-garage-border" />
          </div>

          {currentTabTeams.length === 0 && (
            <p className="text-sm text-garage-muted text-center py-6">
              {activeTab === 'joined' ? '还没有加入任何车队' : '还没有发起过车队'}
            </p>
          )}

          <div className="space-y-2.5">
            {currentTabTeams.map((team) => (
              <div
                key={team.id}
                onClick={() => navigate(`/team/${team.id}`)}
                className="glass-card p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-garage-orange/30 transition-all duration-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-garage-text truncate">
                      {team.scriptName}
                    </span>
                    <span
                      className={cn(
                        'text-[10px] px-1.5 py-0.5 rounded border font-medium',
                        TEAM_STATUS_STYLES[team.status] || 'bg-garage-surface text-garage-muted border-garage-border'
                      )}
                    >
                      {team.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-garage-muted">
                    <span>{team.city}</span>
                    <span>·</span>
                    <span>{formatShortDate(team.startTime)}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-garage-muted shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="section-title mb-3">我的申请</h2>
          {myApplications.length === 0 && (
            <p className="text-sm text-garage-muted text-center py-6">暂无申请记录</p>
          )}
          <div className="space-y-2.5">
            {myApplications.map((app) => {
              const team = teams.find((t) => t.id === app.teamId)
              if (!team) return null
              const config = STATUS_CONFIG[app.status]
              return (
                <div
                  key={app.id}
                  onClick={() => navigate(`/team/${app.teamId}`)}
                  className="glass-card p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-garage-orange/30 transition-all duration-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-garage-text truncate">
                        {team.scriptName}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded border font-medium',
                          config.className
                        )}
                      >
                        {config.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-garage-muted">
                      <Clock className="w-3 h-3" />
                      <span>提交于 {formatShortDate(app.createdAt)}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-garage-muted shrink-0" />
                </div>
              )
            })}
          </div>
        </div>

        <div>
          <h2 className="section-title flex items-center gap-2 mb-3">
            <MessageSquare className="w-5 h-5 text-garage-orange" />
            信用评价
          </h2>
          {player.reviews.length === 0 && (
            <p className="text-sm text-garage-muted text-center py-6">暂无评价</p>
          )}
          <div className="space-y-3">
            {player.reviews.map((review) => (
              <div key={review.id} className="glass-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-garage-text">
                    {review.fromNickname}
                  </span>
                  <span className="text-[10px] text-garage-muted">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <StarRating rating={review.rating} size="sm" />
                <p className="text-sm text-garage-text/80">{review.comment}</p>
                {review.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {review.tags.map((tag) => (
                      <span key={tag} className="neon-tag-blue">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
