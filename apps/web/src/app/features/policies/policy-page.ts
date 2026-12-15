import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../shared/icon/icon';
import { GuestHeader } from '../../shared/guest-header/guest-header';
import { FooterLink, SiteFooter } from '../../shared/site-footer/site-footer';
import { AuthService } from '../../core/services/auth.service';
import { POLICIES, PolicyEntry } from '../../core/policies';

/**
 * Trang chinh sach doi tra, bao mat, van chuyen. Mo cho ca khach chua dang nhap,
 * vi chan trang cua moi trang deu dan toi day.
 */
@Component({
  selector: 'pm-policy-page',
  standalone: true,
  imports: [RouterLink, TranslatePipe, Icon, GuestHeader, SiteFooter],
  templateUrl: './policy-page.html',
  styleUrl: './policy-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyPage {
  /** Lay tu duong dan /policies/:topic; sai hoac thieu thi mo chinh sach dau tien. */
  readonly topic = input<string>();

  /** Da dang nhap thi trang nam trong khung chung, nen khong ve dau va chan trang cua khach. */
  readonly signedIn = inject(AuthService).isSignedIn;

  readonly policies = POLICIES;

  readonly current = computed<PolicyEntry>(
    () => POLICIES.find((one) => one.topic === this.topic()) ?? POLICIES[0],
  );

  readonly guestFooterMenu: FooterLink[] = [
    { path: '/shop', key: 'NAV.SHOP' },
    { path: '/diaries', key: 'NAV.PUBLIC_DIARIES' },
    { path: '/login', key: 'AUTH.SIGN_IN' },
    { path: '/register', key: 'LANDING.START_FREE' },
  ];
}
