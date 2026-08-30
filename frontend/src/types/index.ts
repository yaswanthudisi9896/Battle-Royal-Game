export interface User {
  user_id: string;
  username: string;
  email: string;
  avatar: string;
  xp: number;
  level: number;
  wins: number;
  losses: number;
  total_matches: number;
  total_kills: number;
  total_deaths: number;
  total_damage: number;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  wins: number;
  total_matches: number;
  win_rate: number;
  total_kills: number;
  highest_score: number;
}

export interface MatchPlayerDetail {
  username: string;
  avatar: string;
  score: number;
  kills: number;
  deaths: number;
  damage_dealt: number;
  placement: number;
  xp_gained: number;
}

export interface MatchHistoryItem {
  match_id: string;
  room_id: string;
  arena_name: string;
  result: string;
  score: number;
  kills: number;
  deaths: number;
  damage: number;
  placement: number;
  xp_gained: number;
  duration_seconds: number;
  played_at: string;
  players: MatchPlayerDetail[];
}

export interface QueueStatus {
  status: 'searching' | 'matched' | 'idle';
  queue_count: number;
  max_players: number;
  estimated_wait_seconds: number;
  room_id: string | null;
}

// Game State Types
export interface PlayerState {
  user_id: string;
  username: string;
  avatar: string;
  x: number;
  y: number;
  radius: number;
  health: number;
  max_health: number;
  score: number;
  kills: number;
  deaths: number;
  damage_dealt: number;
  damage: number;
  is_eliminated: boolean;
  respawn_timer: number;
  is_dashing: boolean;
  attack_cooldown: number;
  dash_cooldown: number;
  buffs: string[];
}

export interface ProjectileState {
  id: string;
  owner_id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
}

export interface PowerUpState {
  id: string;
  x: number;
  y: number;
  type: string;
  name: string;
  icon: string;
  color: string;
  radius: number;
}

export interface ArenaObstacle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ArenaState {
  name: string;
  width: number;
  height: number;
  obstacles: ArenaObstacle[];
  spawn_points: { x: number; y: number }[];
  powerup_spots: { x: number; y: number }[];
}

export interface GameState {
  room_id: string;
  status: 'WAITING' | 'COUNTDOWN' | 'ACTIVE' | 'FINISHED';
  time_remaining: number;
  players: PlayerState[];
  projectiles: ProjectileState[];
  powerups: PowerUpState[];
  arena: ArenaState;
}

export interface KillFeedItem {
  id: string;
  victim: string;
  attacker: string;
  timestamp: number;
}

export interface NotificationItem {
  id: string;
  message: string;
  icon: string;
  color: string;
  timestamp: number;
}
