
import { Component, Input } from "@angular/core";
import { NgIf } from "@angular/common";

@Component({
  selector: "app-avatar",
  standalone: true,
  imports: [NgIf],
  template: `
    <img
      class="avatar-image"
      [src]="
        who === 'ane'
          ? 'assets/images/avatar-ane.png'
          : 'assets/images/avatar-mikel.png'
      "
      [alt]="who === 'ane' ? 'Ane' : 'Mikel'"
      [style.width.px]="size"
      [style.height.px]="size"
      role="img"
    />
  `,
  styles: [`
    :host {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }

    .avatar-image {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 50%;
    }
  `]
})
export class AvatarComponent {
  @Input({ required: true }) who: "ane" | "mikel" = "ane";
  @Input() size = 110;
}
