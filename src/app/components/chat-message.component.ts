import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { ChatLine } from '../models/chat.model';

@Component({
  selector: 'app-chat-message', standalone: true, imports: [NgIf],
  template: `
    <div class="chat-line" [class.chat-line-student]="line.speaker === 'student'">
      <div class="chat-avatar" [class.avatar-ane]="line.speaker === 'ane'"
           [class.avatar-mikel]="line.speaker === 'mikel'" [class.avatar-student]="line.speaker === 'student'"
           aria-hidden="true">{{ line.speaker === 'ane' ? 'A' : line.speaker === 'mikel' ? 'M' : 'T' }}</div>
      <div class="chat-message-body">
        <strong>{{ line.speaker === 'ane' ? 'Ane' : line.speaker === 'mikel' ? 'Mikel' : 'Tú' }}</strong>
        <p>{{ line.text }}</p>
      </div>
    </div>
  `
})
export class ChatMessageComponent { @Input({ required: true }) line!: ChatLine; }
