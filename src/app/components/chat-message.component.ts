
import { Component, Input } from "@angular/core";
import { NgIf } from "@angular/common";
import { AvatarComponent } from "./avatar.component";
import { ChatLine } from "../models/chat.model";
import { I18nService } from "../services/i18n.service";
import { inject } from "@angular/core";

@Component({
  selector: "app-chat-message",
  standalone: true,
  imports: [NgIf, AvatarComponent],
  template: `
    <div
      class="chat-line"
      [class.speaker-ane]="line.speaker === 'ane'"
      [class.speaker-mikel]="line.speaker === 'mikel'"
      [class.speaker-student]="line.speaker === 'student'"
    >
      <!-- AVATAR -->
      <div
        class="chat-avatar"
        [class.avatar-ane]="line.speaker === 'ane'"
        [class.avatar-mikel]="line.speaker === 'mikel'"
        [class.avatar-student]="line.speaker === 'student'"
        aria-hidden="true"
      >
        <app-avatar
          *ngIf="line.speaker !== 'student'"
          [who]="line.speaker === 'ane' ? 'ane' : 'mikel'"
          [size]="32"
        ></app-avatar>

      </div>

      <!-- MENSAJE -->
      <div class="chat-message-body">
        <strong>
          {{
            line.speaker === "ane"
              ? "Ane"
              : line.speaker === "mikel"
                ? "Mikel"
                : this.i18n.t("you")
          }}
        </strong>

        <p>{{ line.text }}</p>
      </div>
    </div>
  `,
})
export class ChatMessageComponent {
  @Input({ required: true }) line!: ChatLine;

  readonly i18n = inject(I18nService);
}
