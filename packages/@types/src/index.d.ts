export type SuccessResult = {
  success: boolean
}

export type LoggedInUser = {
  name: string
  isAdmin: boolean
}

export type AuthorizeURLResult = {
  url: string
}

export type LoginResult = {
  apiToken: string
  user: LoggedInUser
}

export interface SoleilEvent {
  code: string
  name: string
  organization: SoleilOrganization
  date: Date
  isConfiguredAdmissionLink: boolean
}

export interface SoleilCircle {
  name: string
  spaceNumber: string
  status?: SoleilCircleStatus
  isAdmitted: boolean | null
}
export type SoleilCircleAppModel = SoleilCircle & {
  updatedAt: number | null
}

/**
 * 出欠ステータス
 */
export type SoleilCircleStatus = 'None' | 'Attend' | 'Absent'

/**
 * 出席登録の処理結果ステータス
 * 1: 成功, 2: エラー
 */
export type RollCallProcessStatus = 1 | 2

export type User = {
  id: number
  name: string
  email: string
  emailVerified: boolean
  createdAt: Date
}

export type Organization = {
  id: number
  name: string
}

export type SoleilOrganization = {
  name: string
}

export type AdmissionProperty = {
  code: string
  hashId: string
}
