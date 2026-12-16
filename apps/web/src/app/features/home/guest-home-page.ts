import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../shared/icon/icon';
import { MoneyPipe } from '../../shared/money.pipe';
import { GoodsService } from '../../core/services/goods.service';
import { Goods } from '../../core/models/api.model';

/** A card in the features grid, with its keys written out in full. */
interface Feature {
  icon: string;
  tone: 'amber' | 'accent' | 'success' | 'memorial';
  nameKey: string;
  textKey: string;
}

/** Mot tam anh tranh len trong thu muc anh trang gioi thieu, kem kich thuoc that de khong nhay bo cuc. */
interface FeltPhoto {
  file: string;
  width: number;
  height: number;
  /** Anh tac pham cua nghe nhan khac (gan nhan "Anh tham khao"); khong co la anh that cua xuong Petmory. */
  ref?: boolean;
}

/** Khung treo tren buc tuong o man dau; slot quyet dinh vi tri va nhip dung dua. */
interface CoverFrame extends FeltPhoto {
  slot: 'a' | 'b' | 'c';
}

/** Mot khung tren buc tuong ky niem: goc treo lech, so cot chiem, nhan ten giong cua be. */
interface WallFrame extends FeltPhoto {
  tilt: number;
  span: number;
  petKey: string;
  altKey: string;
}

/** Mot buoc trong quy trinh lam tranh len, co thu tu that nen danh so. */
interface ProcessStep extends FeltPhoto {
  number: string;
  nameKey: string;
  textKey: string;
  altKey: string;
}

/** Mot co khung go noi 3D de khach chon (san pham chi co mot kieu khung nay). */
interface FrameSize extends FeltPhoto {
  nameKey: string;
  textKey: string;
  altKey: string;
}

import { BounceText } from '../../shared/fx/bounce-text';
import { RevealDirective } from '../../shared/fx/reveal.directive';
import { TiltDirective } from '../../shared/fx/tilt.directive';
import { Brand } from '../../shared/brand/brand';
import { StoreInfo } from '../../shared/store-info/store-info';

import { LanguageToggle } from '../../shared/language-toggle/language-toggle';
import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle';

@Component({
  selector: 'pm-guest-home-page',
  standalone: true,
  imports: [Brand, StoreInfo, BounceText, RevealDirective, TiltDirective, RouterLink, TranslatePipe, Icon, LanguageToggle, ThemeToggle, MoneyPipe],
  templateUrl: './guest-home-page.html',
  styleUrl: './guest-home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuestHomePage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly goodsService = inject(GoodsService);

  readonly authPromptOpen = signal(false);
  readonly readyGoods = signal<Goods[]>([]);
  readonly featuredGoods = computed(() => this.readyGoods().slice(0, 4));

  priceFrom(good: Goods): string {
    const prices = good.variant.filter((one) => one.enabled).map((one) => Number(one.price.$numberDecimal));
    return prices.length > 0 ? String(Math.min(...prices)) : '0';
  }

  constructor() {
    this.goodsService.list({ page: 1 }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (page) => this.readyGoods.set(page.rows.filter((one) => one.enabled)),
      error: () => this.readyGoods.set([]),
    });
    // Anh nen nam duoi thanh dinh: do chieu cao that cua thanh (dien thoai co hai hang)
    // de anh vua khit man hinh va chu khong bi thanh dinh che.
    afterNextRender(() => {
      const bar = this.host.nativeElement.querySelector<HTMLElement>('.lp-bar');
      if (!bar) {
        return;
      }
      const sync = () =>
        this.host.nativeElement.style.setProperty('--lp-bar-h', `${Math.round(bar.getBoundingClientRect().height)}px`);
      sync();
      const watch = new ResizeObserver(sync);
      watch.observe(bar);
      this.destroyRef.onDestroy(() => watch.disconnect());
    });
  }

  readonly features: Feature[] = [
    { icon: 'book', tone: 'amber', nameKey: 'LANDING.FEATURE.DIARY.NAME', textKey: 'LANDING.FEATURE.DIARY.TEXT' },
    { icon: 'sparkle', tone: 'accent', nameKey: 'LANDING.FEATURE.MEMORY.NAME', textKey: 'LANDING.FEATURE.MEMORY.TEXT' },
    { icon: 'gift', tone: 'success', nameKey: 'LANDING.FEATURE.STUDIO.NAME', textKey: 'LANDING.FEATURE.STUDIO.TEXT' },
    { icon: 'users', tone: 'memorial', nameKey: 'LANDING.FEATURE.COMMUNITY.NAME', textKey: 'LANDING.FEATURE.COMMUNITY.TEXT' },
  ];

  /** Man dau chi treo anh that cua xuong Petmory. */
  readonly coverFrames: CoverFrame[] = [
    { slot: 'a', file: 'pom-frame', width: 800, height: 1000 },
    { slot: 'b', file: 'silver-cat-frame', width: 800, height: 1000 },
    { slot: 'c', file: 'persian-frame', width: 800, height: 1000 },
  ];

  readonly marquee = [
    'LANDING.FELT.MARQUEE.1',
    'LANDING.FELT.MARQUEE.2',
    'LANDING.FELT.MARQUEE.3',
    'LANDING.FELT.MARQUEE.4',
    'LANDING.FELT.MARQUEE.5',
  ];

  readonly wallFrames: WallFrame[] = [
    { file: 'persian-frame', width: 800, height: 1000, tilt: -3, span: 2, petKey: 'LANDING.FELT.PET.PERSIAN', altKey: 'LANDING.FELT.ALT.PERSIAN' },
    { file: 'scottish-frame', width: 341, height: 480, tilt: 2, span: 1, ref: true, petKey: 'LANDING.FELT.PET.SCOTTISH', altKey: 'LANDING.FELT.ALT.SCOTTISH' },
    { file: 'shepherd-frame', width: 600, height: 900, tilt: -2, span: 1, ref: true, petKey: 'LANDING.FELT.PET.SHEPHERD', altKey: 'LANDING.FELT.ALT.SHEPHERD' },
    { file: 'pom-frame', width: 800, height: 1000, tilt: 3, span: 2, petKey: 'LANDING.FELT.PET.POM', altKey: 'LANDING.FELT.ALT.POM' },
    { file: 'ginger-frame', width: 389, height: 589, tilt: -2, span: 1, ref: true, petKey: 'LANDING.FELT.PET.GINGER', altKey: 'LANDING.FELT.ALT.GINGER' },
    { file: 'silver-cat-frame', width: 800, height: 1000, tilt: 2, span: 1, petKey: 'LANDING.FELT.PET.SILVER_CAT', altKey: 'LANDING.FELT.ALT.SILVER_CAT' },
  ];

  readonly processSteps: ProcessStep[] = [
    { number: '1', file: 'ginger-frame', width: 389, height: 589, ref: true, nameKey: 'LANDING.FELT.STEP.1.NAME', textKey: 'LANDING.FELT.STEP.1.TEXT', altKey: 'LANDING.FELT.ALT.GINGER' },
    { number: '2', file: 'silver-cat-frame', width: 800, height: 1000, nameKey: 'LANDING.FELT.STEP.2.NAME', textKey: 'LANDING.FELT.STEP.2.TEXT', altKey: 'LANDING.FELT.ALT.SILVER_CAT' },
    { number: '3', file: 'needle-work', width: 676, height: 900, ref: true, nameKey: 'LANDING.FELT.STEP.3.NAME', textKey: 'LANDING.FELT.STEP.3.TEXT', altKey: 'LANDING.FELT.ALT.NEEDLE' },
    { number: '4', file: 'pom-frame', width: 800, height: 1000, nameKey: 'LANDING.FELT.STEP.4.NAME', textKey: 'LANDING.FELT.STEP.4.TEXT', altKey: 'LANDING.FELT.ALT.POM' },
    { number: '5', file: 'scottish-stand', width: 342, height: 479, ref: true, nameKey: 'LANDING.FELT.STEP.5.NAME', textKey: 'LANDING.FELT.STEP.5.TEXT', altKey: 'LANDING.FELT.ALT.STAND' },
  ];

  /** Ba co khung go noi 3D, theo danh muc san pham PT-03. */
  readonly frameSizes: FrameSize[] = [
    { file: 'pom-frame', width: 800, height: 1000, nameKey: 'LANDING.FELT.SIZE.S.NAME', textKey: 'LANDING.FELT.SIZE.S.TEXT', altKey: 'LANDING.FELT.ALT.POM' },
    { file: 'persian-frame', width: 800, height: 1000, nameKey: 'LANDING.FELT.SIZE.M.NAME', textKey: 'LANDING.FELT.SIZE.M.TEXT', altKey: 'LANDING.FELT.ALT.PERSIAN' },
    { file: 'silver-cat-frame', width: 800, height: 1000, nameKey: 'LANDING.FELT.SIZE.L.NAME', textKey: 'LANDING.FELT.SIZE.L.TEXT', altKey: 'LANDING.FELT.ALT.SILVER_CAT' },
  ];


  /** Nut "Kham pha" tren anh nen: cuon toi lop noi dung, chua cho thanh dinh dang dinh. */
  scrollToStart(event: Event): void {
    event.preventDefault();
    const front = document.getElementById('start');
    if (!front) {
      return;
    }
    const bar = document.querySelector('.lp-bar')?.getBoundingClientRect().height ?? 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: front.getBoundingClientRect().top + window.scrollY - bar, behavior: reduce ? 'auto' : 'smooth' });
  }

  openAuthPrompt(): void { this.authPromptOpen.set(true); }
  closeAuthPrompt(): void { this.authPromptOpen.set(false); }
}
