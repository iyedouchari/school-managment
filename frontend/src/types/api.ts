export type RecordData = Record<string, string | number | boolean | null>
export type Data = Record<string, RecordData[]>
export type Session = {
  user: { email: string; role: string; id: number }
  token: string
}
