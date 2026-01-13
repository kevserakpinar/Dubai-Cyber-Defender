export type BuildingId = 'burj' | 'frame' | 'palm' | 'museum';

export interface Building {
  id: BuildingId;
  name: string;
  image: string;
  status: 'secure' | 'attacked' | 'neutral';
  flag: string; // The secret flag needed to save it
  gameType: 'social' | 'phishing';
}

export interface SocialProfile {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  mutualFriends: number;
  accountAgeMonths: number;
  isFake: boolean;
  redFlags: string[]; // List of reasons why it's fake (or empty if real)
}

export interface PhishingEmail {
  id: string;
  sender: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  linkUrl: string;
}

export interface GameResult {
  success: boolean;
  score: number;
  flag?: string;
}