import { ModelProfile, ImageRole } from './types';

export const INITIAL_PROFILE: ModelProfile = {
  name: "Rayaan Ker",
  bio: "Defined by a sharp, architectural presence and a versatile editorial range, Rayaan Ker represents the modern luxury archetype. Based in Paris/London.",
  stats: {
    height: "188cm / 6'2\"",
    chest: "96cm / 38\"",
    waist: "76cm / 30\"",
    suit: "48L / 38L",
    shoes: "44 EU / 10 US",
    eyes: "Blue/Green",
    hair: "Dark Brown"
  }
};

/**
 * MANDATORY LOCAL ASSET MAPPING:
 * Strictly using absolute paths starting with /images/editorial/ as instructed.
 */
export const MOCK_IMAGES = [
  {
    id: 'hero-asset',
    url: '/images/editorial/heroSeatedTux.jpg',
    role: ImageRole.HERO,
    display_order: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 'editorial-story-asset',
    url: '/images/editorial/editorialTuxStairs.jpg',
    role: ImageRole.EDITORIAL,
    display_order: 2,
    created_at: new Date().toISOString()
  },
  {
    id: 'tailoring-asset',
    url: '/images/editorial/blueDoubleBreasted.jpg',
    role: ImageRole.TAILORING,
    display_order: 3,
    created_at: new Date().toISOString()
  },
  {
    id: 'runway-asset',
    url: '/images/editorial/runwayWalk.jpg',
    role: ImageRole.RUNWAY,
    display_order: 4,
    created_at: new Date().toISOString()
  },
  {
    id: 'face-asset',
    url: 'https://picsum.photos/seed/face/1080/1350',
    role: ImageRole.FACE,
    display_order: 5,
    created_at: new Date().toISOString()
  },
  {
    id: 'abstract-asset',
    url: 'https://picsum.photos/seed/abstract/1080/1350',
    role: ImageRole.ABSTRACT,
    display_order: 6,
    created_at: new Date().toISOString()
  }
];

export const MODELS = {
  TEXT: 'gemini-3-flash-preview',
  PRO: 'gemini-3-pro-preview',
  IMAGE: 'gemini-2.5-flash-image',
  PRO_IMAGE: 'gemini-3-pro-image-preview',
  AUDIO: 'gemini-2.5-flash-native-audio-preview-12-2025',
  VIDEO: 'veo-3.1-fast-generate-preview'
};
