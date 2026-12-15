import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { POLICIES } from '../../core/policies';
import { SocialLinks } from '../social-links/social-links';

/**
 * Thong tin nguoi ban o chan trang: ten cua hang, dia chi, duong toi ba chinh
 * sach (doi tra, bao mat, van chuyen), va tuy chon cac kenh lien he.
 * Dat tren nen toi cua chan trang, nen chu lay mau tu --pm-on-night.
 */
@Component({
  selector: 'pm-store-info',
  standalone: true,
  imports: [RouterLink, TranslatePipe, SocialLinks],
  templateUrl: './store-info.html',
  styleUrl: './store-info.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreInfo {
  /** Chan trang nao chua co cot lien he rieng thi hien luon cac kenh o day. */
  readonly social = input(false);

  readonly policies = POLICIES;
}
