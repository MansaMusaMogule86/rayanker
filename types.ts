
export enum ImageRole {
  HERO = 'hero',
  FACE = 'face',
  EDITORIAL = 'editorial',
  TAILORING = 'tailoring',
  RUNWAY = 'runway',
  ABSTRACT = 'abstract'
}

export interface ModelImage {
  id: string;
  url: string;
  role: ImageRole;
  display_order: number;
  created_at: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ModelProfile {
  name: string;
  bio: string;
  stats: {
    height: string;
    chest: string;
    waist: string;
    suit: string;
    shoes: string;
    eyes: string;
    hair: string;
  };
}

export type AppView = 'public' | 'admin' | 'login';
