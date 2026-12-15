/**
 * Where the contact buttons point. Kept in one place so a channel is never
 * written into a template, and so changing an address touches a single file.
 */
export interface SocialLink {
  /** Translation key for the channel name. */
  key: string;
  url: string;
  /** Short label drawn with a character, so no icon font is needed. */
  glyph: string;
  /** Colour group the stylesheet uses to tint the button. */
  tone: 'facebook' | 'instagram';
}

/** Chi ghi cac kenh cua hang dang dung that; them kenh moi thi them o day. */
export const SOCIAL_LINKS: SocialLink[] = [
  { key: 'SOCIAL.FACEBOOK', url: 'https://www.facebook.com/profile.php?id=61594525378642', glyph: 'f', tone: 'facebook' },
  { key: 'SOCIAL.INSTAGRAM', url: 'https://www.instagram.com/petmo_ry/', glyph: '◎', tone: 'instagram' },
];
