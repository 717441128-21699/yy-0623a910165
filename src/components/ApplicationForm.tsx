import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Clock, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react'
import { useStore } from '@/store'
import type { Application } from '@/types'

interface ApplicationFormProps {
  teamId: string
  onClose: () => void
  open: boolean
}

const DEALBREAKER_OPTIONS = [
  '不接受挂机',
  '不接受跳车',
  '不接受迟到',
  '不接受剧透',
  '不接受手机党',
  '不接受情感本',
  '不接受恐怖本',
]

const END_TIME_OPTIONS = [
  { label: '按时结束', value: 'on-time' },
  { label: '可延30分钟', value: 'extend-30' },
  { label: '可延1小时', value: 'extend-60' },
  { label: '多久都行', value: 'any' },
]

export default function ApplicationForm({ teamId, onClose, open }: ApplicationFormProps) {
  const team = useStore((s) => s.getTeamById(teamId))
  const currentPlayerId = useStore((s) => s.currentPlayerId)
  const submitApplication = useStore((s) => s.submitApplication)
  const applications = useStore((s) => s.applications)

  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [selectedDealbreakers, setSelectedDealbreakers] = useState<string[]>([])
  const [customDealbreaker, setCustomDealbreaker] = useState('')
  const [endTimeChoice, setEndTimeChoice] = useState('on-time')
  const [willingToWaitlist, setWillingToWaitlist] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!team) return null

  const existingApplication = applications.find(
    (a) => a.teamId === teamId && a.playerId === currentPlayerId
  )

  const unfilledRoles = team.members
    .filter((m) => !m.role)
    .map((m) => m.nickname)

  const availableRoles = team.totalSlots > team.filledSlots
    ? Array.from({ length: team.totalSlots - team.filledSlots }, (_, i) => `角色${i + 1}`)
    : []

  const allRoles = availableRoles.length > 0 ? availableRoles : ['任意角色']

  const toggleRole = (role: string) => {
    if (role === '任意角色') {
      setSelectedRoles([])
      return
    }
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    )
  }

  const toggleDealbreaker = (tag: string) => {
    setSelectedDealbreakers((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleSubmit = () => {
    if (existingApplication || submitted) return

    const allDealbreakers = [...selectedDealbreakers]
    if (customDealbreaker.trim()) {
      allDealbreakers.push(customDealbreaker.trim())
    }

    const application: Application = {
      id: Date.now().toString(),
      teamId,
      playerId: currentPlayerId,
      preferredRoles: selectedRoles,
      dealbreakers: allDealbreakers,
      acceptableEndTime: endTimeChoice,
      willingToWaitlist,
      status: '待审核',
      createdAt: new Date().toISOString(),
    }

    submitApplication(application)
    setSubmitted(true)
    setTimeout(() => {
      onClose()
      setSubmitted(false)
    }, 1500)
  }

  const formatEndTime = (isoString: string) => {
    const d = new Date(isoString)
    return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-garage-card/95 backdrop-blur-lg border-t border-garage-border/50"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-garage-card/90 backdrop-blur-md border-b border-garage-border/30">
              <h2 className="text-lg font-bold text-garage-text">申请上车</h2>
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-garage-hover transition-colors">
                <X className="w-5 h-5 text-garage-muted" />
              </button>
            </div>

            {submitted ? (
              <div className="flex flex-col items-center justify-center py-16 px-5">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                  className="w-16 h-16 rounded-full bg-garage-green/20 flex items-center justify-center mb-4"
                >
                  <Check className="w-8 h-8 text-garage-green" />
                </motion.div>
                <p className="text-garage-text font-bold text-lg">申请已提交</p>
                <p className="text-garage-muted text-sm mt-1">等待组织者审核</p>
              </div>
            ) : existingApplication ? (
              <div className="flex flex-col items-center justify-center py-16 px-5">
                <AlertTriangle className="w-12 h-12 text-garage-yellow mb-4" />
                <p className="text-garage-text font-bold text-lg">你已经申请过了</p>
                <p className="text-garage-muted text-sm mt-1">当前状态：{existingApplication.status}</p>
              </div>
            ) : (
              <div className="px-5 py-4 space-y-6">
                <div>
                  <h3 className="section-title mb-3">偏好角色</h3>
                  <div className="flex flex-wrap gap-2">
                    {allRoles.map((role) => {
                      const isSelected = selectedRoles.includes(role) || (role === '任意角色' && selectedRoles.length === 0)
                      return (
                        <button
                          key={role}
                          onClick={() => toggleRole(role)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                            isSelected
                              ? 'bg-garage-orange/20 text-garage-orange border-garage-orange/50'
                              : 'bg-garage-surface text-garage-muted border-garage-border hover:border-garage-hover'
                          }`}
                        >
                          {role}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="section-title mb-3">雷区标签</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {DEALBREAKER_OPTIONS.map((tag) => {
                      const isSelected = selectedDealbreakers.includes(tag)
                      return (
                        <button
                          key={tag}
                          onClick={() => toggleDealbreaker(tag)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                            isSelected
                              ? 'bg-garage-red/20 text-garage-red border-garage-red/50'
                              : 'bg-garage-surface text-garage-muted border-garage-border hover:border-garage-hover'
                          }`}
                        >
                          {tag}
                        </button>
                      )
                    })}
                  </div>
                  <input
                    type="text"
                    value={customDealbreaker}
                    onChange={(e) => setCustomDealbreaker(e.target.value)}
                    placeholder="其他雷区（选填）"
                    className="w-full px-3 py-2 rounded-lg bg-garage-surface border border-garage-border text-garage-text placeholder-garage-muted text-sm focus:outline-none focus:border-garage-orange/50 transition-colors"
                  />
                </div>

                <div>
                  <h3 className="section-title mb-3">可接受结束时间</h3>
                  <div className="flex items-center gap-2 mb-3 text-sm text-garage-muted">
                    <Clock className="w-4 h-4" />
                    <span>预计结束：{formatEndTime(team.endTime)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {END_TIME_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setEndTimeChoice(opt.value)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-200 ${
                          endTimeChoice === opt.value
                            ? 'bg-garage-blue/20 text-garage-blue border-garage-blue/50'
                            : 'bg-garage-surface text-garage-muted border-garage-border hover:border-garage-hover'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="section-title">愿意候补</h3>
                      <p className="text-xs text-garage-muted mt-0.5">
                        车队满员后，有玩家退出时优先通知你
                      </p>
                    </div>
                    <button
                      onClick={() => setWillingToWaitlist(!willingToWaitlist)}
                      className="p-1 transition-colors"
                    >
                      {willingToWaitlist ? (
                        <ToggleRight className="w-8 h-8 text-garage-orange" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-garage-muted" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  className="btn-primary w-full text-center"
                >
                  提交申请
                </button>

                <div className="h-4" />
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
