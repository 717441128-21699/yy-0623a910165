export type ScriptType = "限定" | "城限" | "盒装"

export type Difficulty = "新手" | "进阶" | "烧脑"

export type TeamStatus = "招募中" | "已满" | "已开" | "已取消"

export type ApplicationStatus = "待审核" | "已通过" | "已拒绝" | "候补"

export interface TeamMember {
  playerId: string
  nickname: string
  avatar: string
  role?: string
  isOrganizer: boolean
}

export interface Team {
  id: string
  scriptName: string
  scriptType: ScriptType
  difficulty: Difficulty
  genre: string[]
  city: string
  district: string
  storeName: string
  startTime: string
  endTime: string
  totalSlots: number
  filledSlots: number
  atmosphere: string[]
  organizerId: string
  members: TeamMember[]
  status: TeamStatus
  createdAt: string
  description?: string
}

export interface Player {
  id: string
  nickname: string
  avatar: string
  rating: number
  totalGames: number
  noShowCount: number
  playStyles: string[]
  reviews: Review[]
  teamsJoined: number
  teamsOrganized: number
}

export interface Review {
  id: string
  fromPlayerId: string
  fromNickname: string
  rating: number
  comment: string
  tags: string[]
  createdAt: string
}

export interface Application {
  id: string
  teamId: string
  playerId: string
  preferredRoles: string[]
  dealbreakers: string[]
  acceptableEndTime: string
  willingToWaitlist: boolean
  status: ApplicationStatus
  createdAt: string
}

export interface RadarSetting {
  id: string
  playerId: string
  scriptName: string
  cities: string[]
  isActive: boolean
  createdAt: string
}

export interface RadarMatch {
  radarId: string
  teamId: string
  matchReason: string
  isRead: boolean
  matchedAt: string
}

export interface Filters {
  city: string
  district: string
  scriptType: string
  timeRange: string
}

export interface Script {
  id: string
  name: string
  type: ScriptType
  difficulty: Difficulty
  genre: string[]
  playerCount: [number, number]
  duration: number
  description: string
}
