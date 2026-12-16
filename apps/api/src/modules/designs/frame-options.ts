/**
 * Kieu va mau khung cua tranh len (PT-03). San pham chi con khung go noi 3D:
 * bo khung tron (vong theu) va cac mau son (trang, den, hong phan).
 *
 * Ban ghi cu van co the mang gia tri da bo, nen luoc do van nhan danh sach day du
 * (LEGACY_*), con du lieu moi chi nhan danh sach dang ban.
 */
export const FRAME_SHAPES = ['SQUARE', 'LANDSCAPE', 'PORTRAIT'] as const;
export const FRAME_FINISHES = ['WALNUT', 'OAK'] as const;

export const LEGACY_FRAME_SHAPES = ['ROUND', ...FRAME_SHAPES];
export const LEGACY_FRAME_FINISHES = [...FRAME_FINISHES, 'WHITE', 'BLACK', 'ROSE'];

export const DEFAULT_FRAME_SHAPE = 'SQUARE';
export const DEFAULT_FRAME_FINISH = 'WALNUT';

/** Kieu khung dang ban; gia tri da bo hoac thieu thi ve khung vuong. */
export function offeredFrameShape(shape: string | null | undefined): string {
  return (FRAME_SHAPES as readonly string[]).includes(shape ?? '') ? (shape as string) : DEFAULT_FRAME_SHAPE;
}

/** Mau go dang ban; mau son da bo hoac thieu thi ve go oc cho. */
export function offeredFrameFinish(finish: string | null | undefined): string {
  return (FRAME_FINISHES as readonly string[]).includes(finish ?? '') ? (finish as string) : DEFAULT_FRAME_FINISH;
}
