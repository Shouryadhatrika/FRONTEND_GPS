import type { AuthResponse, User } from "@/types"
import { DCP_ZONES, POLICE_STATIONS, USER_KEY, ZONES } from "@/utils/constants"
import { request } from "./client"

interface Credential {
  username: string
  password: string
  user: User
}

/** Build the full mock user directory + credentials from the org hierarchy. */
function buildDirectory(): { users: User[]; credentials: Credential[] } {
  const credentials: Credential[] = []
  let nextId = 1

  const add = (partial: Omit<User, "id" | "email">): User => {
    const id = nextId++
    const email = `${partial.username}@tstraffic.gov.in`
    const user: User = { id, email, ...partial }
    credentials.push({ username: user.username, password: `${user.username}@123`, user })
    return user
  }

  // Jt. CP — SuperAdmin, sees everything (no zone/ps scope fields).
  add({ username: "jtcp", name: "Jt. CP Traffic", role: "SuperAdmin" })

  // One DCP per DCP zone.
  DCP_ZONES.forEach((dcpZone) => {
    add({ username: `dcp${dcpZone.id}`, name: dcpZone.name, role: "DCP", dcpZoneId: dcpZone.id })
  })

  // One ACP per zone.
  ZONES.forEach((zone) => {
    add({
      username: `acp${zone.id}`,
      name: zone.name,
      role: "ACP",
      zoneId: zone.id,
      dcpZoneId: zone.dcpZoneId,
    })
  })

  // One PS user per police station.
  POLICE_STATIONS.forEach((station) => {
    add({
      username: `ps${station.id}`,
      name: `${station.name} Traffic PS`,
      role: "PS",
      psId: station.id,
      zoneId: station.zoneId,
    })
  })

  return { users: credentials.map((c) => c.user), credentials }
}

const { users: MOCK_USERS, credentials: MOCK_CREDENTIALS } = buildDirectory()

/** SuperAdmin is the safe default when nothing is stored. */
const DEFAULT_USER: User = MOCK_USERS[0]

function mockToken(): string {
  // Fake JWT-looking token (header.payload.signature) for preview only.
  const payload = btoa(JSON.stringify({ sub: 1, exp: Math.floor(Date.now() / 1000) + 8 * 3600 }))
  return `mock.${payload}.signature`
}

function readStoredUser(): User {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as User) : DEFAULT_USER
  } catch {
    return DEFAULT_USER
  }
}

export function login(username: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: { username, password },
    noAuth: true,
    fallback: () => {
      const match = MOCK_CREDENTIALS.find((c) => c.username === username && c.password === password)
      if (!match) throw new Error("Invalid credentials")
      return { token: mockToken(), user: match.user }
    },
  })
}

export function getMe(): Promise<User> {
  return request<User>("/auth/me", { fallback: () => readStoredUser() })
}
