import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Users,
  Shield,
  MessageSquare,
  UserX,
  Calendar,
  Timer,
} from 'lucide-react'
import { useStore } from '@/store'
import ApplicationForm from '@/components/ApplicationForm'
import type { ScriptType, TeamStatus } from '@/types'

const SCRIPT_TYPE_STYLE: Record<ScriptType, { bg: string; text: string; glow: string }> = {
  '限定': { bg: 'bg-garage-orange/20', text: 'text-garage-orange', glow: 'bg-glow-orange' },
  '城限': { bg: 'bg-garage-blue/20', text: 'text-garage-blue', glow: 'bg-glow-blue' },
  '盒装': { bg: 'bg-garage-muted/20', text: 'text-garage-muted', glow: '' },
}

const STATUS_STYLE: Record<TeamStatus, { bg: string; text: string }> = {
  '招募中': { bg: 'bg-garage-green/20', text: 'text-garage-green' },
  '已满': { bg: 'bg-garage-yellow/20', text: 'text-garage-yellow' },
  '已开': { bg: 'bg-garage-blue/20', text: 'text-garage-blue' },
  '已取消': { bg: 'bg-garage-red/20', text: 'text-garage-red' },
}

const DIFFICULTY_STYLE: Record<string, { bg: string; text: string }> = {
  '新手': { bg: 'bg-garage-green/20', text: 'text-garage-green' },
  '进阶': { bg: 'bg-garage-yellow/20', text: 'text-garage-yellow' },
  '烧脑': { bg: 'bg-garage-red/20', text: 'text-garage-red' },
}

function formatDate(iso: string) {
  const d = new Date(iso)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const weekday = weekdays[d.getDay()]
  return `${month}月${day}日 周${weekday} ${hours}:${minutes}`
}

function formatDuration(startTime: string, endTime: string) {
  const diff = (new Date(endTime).getTime() - new Date(startTime).getTime()) / (1000 * 60)
  const hours = Math.floor(diff / 60)
  const mins = diff % 60
  if (mins === 0) return `约${hours}小时`
  return `约${hours}小时${mins}分钟`
}

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i < Math.floor(rating) ? 'text-garage-yellow fill-garage-yellow' : 'text-garage-border'
          }`}
        />
      ))}
      <span className="text-xs text-garage-muted ml-1">{rating.toFixed(1)}</span>
    </div>
  )
}

export default function TeamDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const team = useStore((s) => s.getTeamById(id ?? ''))
  const getPlayerById = useStore((s) => s.getPlayerById)
  const currentPlayerId = useStore((s) => s.currentPlayerId)
  const applications = useStore((s) => s.applications)

  const [formOpen, setFormOpen] = useState(false)

  if (!team) {
    return (
      <div className="min-h-screen bg-garage-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-garage-muted text-lg mb-4">车队不存在</p>
          <button onClick={() => navigate('/')} className="btn-ghost">
            返回车库
          </button>
        </div>
      </div>
    )
  }

  const organizer = getPlayerById(team.organizerId)
  const typeStyle = SCRIPT_TYPE_STYLE[team.scriptType]
  const statusStyle = STATUS_STYLE[team.status]
  const difficultyStyle = DIFFICULTY_STYLE[team.difficulty] ?? DIFFICULTY_STYLE['进阶']

  const existingApplication = applications.find(
    (a) => a.teamId === team.id && a.playerId === currentPlayerId
  )

  const isOrganizer = team.organizerId === currentPlayerId
  const isMember = team.members.some((m) => m.playerId === currentPlayerId)

  const emptySlots = team.totalSlots - team.filledSlots

  const APPLICATION_STATUS_MAP: Record<string, { bg: string; text: string; label: string }> = {
    '待审核': { bg: 'bg-garage-yellow/20', text: 'text-garage-yellow', label: '待审核' },
    '已通过': { bg: 'bg-garage-green/20', text: 'text-garage-green', label: '已通过' },
    '已拒绝': { bg: 'bg-garage-red/20', text: 'text-garage-red', label: '已拒绝' },
    '候补': { bg: 'bg-garage-blue/20', text: 'text-garage-blue', label: '候补中' },
  }

  return (
    <div className="min-h-screen bg-garage-bg pb-8">
      <div className={`relative overflow-hidden ${typeStyle.glow}`}>
        <div className="relative z-10">
          <div className="flex items-center gap-3 px-4 pt-4 pb-2">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-lg hover:bg-garage-hover transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-garage-muted" />
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="px-5 pb-6"
          >
            <div className="flex items-start gap-3 mb-3">
              <h1 className="text-2xl font-black text-garage-text leading-tight">
                {team.scriptName}
              </h1>
              <span
                className={`shrink-0 px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                  typeStyle.bg
                } ${typeStyle.text} ${
                  team.scriptType === '限定'
                    ? 'border-garage-orange/40'
                    : team.scriptType === '城限'
                    ? 'border-garage-blue/40'
                    : 'border-garage-border/40'
                }`}
              >
                {team.scriptType}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {team.genre.map((g) => (
                <span key={g} className="neon-tag-orange">
                  {g}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-garage-muted">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${difficultyStyle.bg} ${difficultyStyle.text}`}>
                <Shield className="w-3 h-3" />
                {team.difficulty}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-4 h-4" />
                {team.filledSlots}/{team.totalSlots}人
              </span>
              <span className="inline-flex items-center gap-1">
                <Timer className="w-4 h-4" />
                {formatDuration(team.startTime, team.endTime)}
              </span>
            </div>

            {team.description && (
              <p className="mt-3 text-sm text-garage-muted leading-relaxed">
                {team.description}
              </p>
            )}
          </motion.div>
        </div>
      </div>

      {organizer && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mx-4 mt-4 glass-card p-4"
        >
          <h2 className="section-title mb-3">组织者</h2>
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <img
                src={organizer.avatar}
                alt={organizer.nickname}
                className="w-14 h-14 rounded-full object-cover border-2 border-garage-orange/50"
              />
              <div className="absolute -inset-0.5 rounded-full bg-garage-orange/20 blur-sm -z-10" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-garage-text">{organizer.nickname}</span>
                <StarRating rating={organizer.rating} />
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-garage-muted">
                <span>共{organizer.totalGames}局</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="flex items-center gap-1">
                <UserX className="w-3.5 h-3.5" />
                <span className="text-xs text-garage-muted">鸽车</span>
                <span
                  className={`text-xs font-bold ${
                    organizer.noShowCount > 0 ? 'text-garage-red' : 'text-garage-green'
                  }`}
                >
                  {organizer.noShowCount}次
                </span>
              </div>
              <span className="text-xs text-garage-muted">
                组队{organizer.teamsOrganized}次
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {organizer.playStyles.map((style) => (
              <span
                key={style}
                className="px-2 py-0.5 rounded text-xs bg-garage-surface text-garage-muted border border-garage-border/50"
              >
                {style}
              </span>
            ))}
          </div>

          {organizer.reviews.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-garage-muted">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>最近评价</span>
              </div>
              {organizer.reviews.slice(0, 3).map((review) => (
                <div
                  key={review.id}
                  className="p-2.5 rounded-lg bg-garage-surface/60 border border-garage-border/30"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-garage-text">
                      {review.fromNickname}
                    </span>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="text-xs text-garage-muted leading-relaxed">{review.comment}</p>
                  {review.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-garage-hover/50 text-garage-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="mx-4 mt-4 glass-card p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title">车队状态</h2>
          <span
            className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}
          >
            {team.status}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {Array.from({ length: team.totalSlots }, (_, i) => {
            const member = team.members[i]
            if (member) {
              return (
                <div
                  key={`filled-${i}`}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg bg-garage-surface/60 border ${
                    member.isOrganizer ? 'border-garage-orange/40' : 'border-garage-border/30'
                  }`}
                >
                  <img
                    src={member.avatar}
                    alt={member.nickname}
                    className={`w-10 h-10 rounded-full object-cover ${
                      member.isOrganizer ? 'ring-2 ring-garage-orange/50' : ''
                    }`}
                  />
                  <span className="text-xs text-garage-text font-medium truncate w-full text-center">
                    {member.nickname}
                  </span>
                  {member.role ? (
                    <span className="text-[10px] text-garage-orange truncate w-full text-center">
                      {member.role}
                    </span>
                  ) : (
                    <span className="text-[10px] text-garage-muted">待分配</span>
                  )}
                  {member.isOrganizer && (
                    <span className="text-[10px] text-garage-orange font-bold">组织者</span>
                  )}
                </div>
              )
            }
            return (
              <div
                key={`empty-${i}`}
                className="flex flex-col items-center justify-center gap-1 p-2 rounded-lg border border-dashed border-garage-border/50 bg-garage-surface/30"
              >
                <Users className="w-6 h-6 text-garage-border" />
                <span className="text-xs text-garage-muted">空位</span>
              </div>
            )
          })}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-garage-orange shrink-0" />
            <span className="text-garage-muted">{formatDate(team.startTime)}</span>
            <span className="text-garage-border">→</span>
            <span className="text-garage-muted">{formatDate(team.endTime)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-garage-orange shrink-0" />
            <span className="text-garage-text">{team.city}</span>
            <span className="text-garage-muted">·</span>
            <span className="text-garage-text">{team.district}</span>
            <span className="text-garage-muted">·</span>
            <span className="text-garage-text">{team.storeName}</span>
          </div>
        </div>
      </motion.div>

      {team.atmosphere.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mx-4 mt-4 glass-card p-4"
        >
          <h2 className="section-title mb-2">氛围标签</h2>
          <div className="flex flex-wrap gap-2">
            {team.atmosphere.map((a) => (
              <span key={a} className="neon-tag-blue">
                {a}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="mx-4 mt-6"
      >
        {isOrganizer || isMember ? (
          <div className="w-full py-3 rounded-lg bg-garage-surface border border-garage-border text-center text-sm text-garage-muted">
            你已在此车队中
          </div>
        ) : existingApplication ? (
          <div className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-garage-surface border border-garage-border">
            <span className="text-sm text-garage-muted">申请状态：</span>
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                APPLICATION_STATUS_MAP[existingApplication.status]?.bg ?? ''
              } ${APPLICATION_STATUS_MAP[existingApplication.status]?.text ?? ''}`}
            >
              {APPLICATION_STATUS_MAP[existingApplication.status]?.label ?? existingApplication.status}
            </span>
          </div>
        ) : team.status === '已满' ? (
          <div className="space-y-2">
            <div className="w-full py-3 rounded-lg bg-garage-surface/50 border border-garage-border text-center text-sm text-garage-muted">
              已满员
            </div>
            <button
              onClick={() => setFormOpen(true)}
              className="btn-ghost w-full text-center"
            >
              申请候补
            </button>
          </div>
        ) : team.status === '招募中' ? (
          <button
            onClick={() => setFormOpen(true)}
            className="btn-primary w-full text-center flex items-center justify-center gap-2"
          >
            <Users className="w-4 h-4" />
            申请上车
          </button>
        ) : team.status === '已取消' ? (
          <div className="w-full py-3 rounded-lg bg-garage-red/10 border border-garage-red/20 text-center text-sm text-garage-red">
            车队已取消
          </div>
        ) : (
          <div className="w-full py-3 rounded-lg bg-garage-surface border border-garage-border text-center text-sm text-garage-muted">
            车队已开，无法申请
          </div>
        )}
      </motion.div>

      <ApplicationForm
        teamId={team.id}
        onClose={() => setFormOpen(false)}
        open={formOpen}
      />
    </div>
  )
}
