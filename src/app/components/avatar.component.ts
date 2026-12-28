import { Component, Input } from "@angular/core";
import { NgIf } from "@angular/common";

@Component({
  selector: "app-avatar",
  standalone: true,
  imports: [NgIf],
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 100 100"
      role="img"
      [attr.aria-label]="who === 'ane' ? 'Ane' : 'Mikel'"
    >
      <circle *ngIf="who === 'ane'" cx="80" cy="22" r="14" fill="#5B3A8E" />
      <circle
        cx="50"
        cy="54"
        r="38"
        [attr.fill]="who === 'ane' ? '#F2C7A0' : '#D9A376'"
      />
      <path
        d="M12 52C8 4 92 4 88 52C70 28 40 46 12 52Z"
        [attr.fill]="who === 'ane' ? '#5B3A8E' : '#2F2A26'"
      />
      <circle cx="36" cy="56" r="4" />
      <circle cx="64" cy="56" r="4" />
      <path
        d="M36 72Q50 84 64 72"
        fill="none"
        stroke="#222"
        stroke-width="4"
        stroke-linecap="round"
      />
      <path
        *ngIf="who === 'mikel'"
        d="M25 56a11 11 0 1 0 22 0a11 11 0 1 0-22 0M53 56a11 11 0 1 0 22 0a11 11 0 1 0-22 0M47 56h6"
        fill="none"
        stroke="#222"
        stroke-width="3"
      />
    </svg>
  `,
})
export class AvatarComponent {
  @Input({ required: true }) who: "ane" | "mikel" = "ane";
  @Input() size = 110;
}
