import saved from './music.json';

/** Music beds in public/music, scored to the v2 beats by scripts/music.mjs. */
export const TRACKS = ['none', 'piano', 'strings', 'pulse'] as const;
export type Music = (typeof TRACKS)[number];
export type MusicSettings = { track: Music; volume: number };

export const MUSIC_DEFAULTS: MusicSettings = { track: 'piano', volume: 0.8 };
/** What the editor last saved (src/music.json); the render uses it unless props say otherwise. */
export const MUSIC: MusicSettings = { ...MUSIC_DEFAULTS, ...(saved as Partial<MusicSettings>) };
