import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface ChatMessage {
  text: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chatbot-container">
      <!-- Chat Window -->
      <div class="chat-window" *ngIf="isOpen()" [class.active]="isOpen()">
        
        <!-- Header -->
        <div class="chat-header">
          <div class="header-info">
            <div class="online-indicator"></div>
            <strong>Healthcare Assistant</strong>
          </div>
          <button class="close-btn" (click)="toggleChat()">&#10005;</button>
        </div>

        <!-- Messages Area -->
        <div class="chat-messages" #scrollMe>
          <div class="message" *ngFor="let msg of messages()" [ngClass]="{'user-msg': msg.isUser, 'bot-msg': !msg.isUser}">
            <div class="msg-bubble">
              {{ msg.text }}
            </div>
            <div class="msg-time">{{ msg.timestamp | date:'shortTime' }}</div>
          </div>
          
          <div class="typing-indicator" *ngIf="isTyping()">
            <span></span><span></span><span></span>
          </div>
        </div>

        <!-- Input Area -->
        <div class="chat-input-area">
          <input 
            type="text" 
            [(ngModel)]="newMessage" 
            (keyup.enter)="sendMessage()"
            placeholder="Type your question here..." 
            class="chat-input"/>
          <button class="send-btn" (click)="sendMessage()" [disabled]="!newMessage.trim()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          </button>
        </div>
      </div>

      <!-- Floating Button -->
      <button class="chat-fab" (click)="toggleChat()" *ngIf="!isOpen()">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
      </button>
    </div>
  `,
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent {
  isOpen = signal(false);
  isTyping = signal(false);
  newMessage = '';
  
  messages = signal<ChatMessage[]>([
    { text: 'Hello! How can I help you today? You can ask me simple queries about appointments or doctors.', isUser: false, timestamp: new Date() }
  ]);

  toggleChat() {
    this.isOpen.set(!this.isOpen());
  }

  sendMessage() {
    const text = this.newMessage.trim();
    if (!text) return;

    // Add user message
    this.messages.update(msgs => [...msgs, {
      text,
      isUser: true,
      timestamp: new Date()
    }]);
    
    this.newMessage = '';
    this.isTyping.set(true);

    // Simulate API delay for bot response
    setTimeout(() => {
      this.isTimerFinished(text);
    }, 1000);
  }

  private isTimerFinished(text: string) {
    this.isTyping.set(false);
    this.generateBotResponse(text);
  }

  private generateBotResponse(userText: string) {
    const text = userText.toLowerCase();
    let reply = "I'm still learning! For complex issues, please contact our support desk.";

    if (text.includes('appointment') || text.includes('book')) {
      reply = "You can book an appointment from the 'Book Appointment' section in your Patient Dashboard.";
    } else if (text.includes('doctor') || text.includes('specialist')) {
      reply = "You can view available doctors during the booking process. We have cardiologists, surgeons, and general physicians.";
    } else if (text.includes('hello') || text.includes('hi')) {
      reply = "Hi there! How can I assist you with your portal today?";
    } else if (text.includes('timing') || text.includes('hours')) {
      reply = "Our clinic is open Monday to Saturday from 9 AM to 8 PM.";
    }

    this.messages.update(msgs => [...msgs, {
      text: reply,
      isUser: false,
      timestamp: new Date()
    }]);
  }
}
