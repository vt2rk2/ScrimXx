export type Player = {
  id: string;
  username: string;
  discord: string;
  rank: string;
  kd: number;
  matches: number;
  hours: number;
  avatar: string;
  trustLevel: 'Rookie' | 'Trusted' | 'Advanced' | 'Verified';
};

export type Challenge = {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  game: 'Rocket League' | 'COD7';
  mode: '1v1' | '2v2' | '3v3' | '4v4';
  region: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'completed';
  createdAt: string;
};
