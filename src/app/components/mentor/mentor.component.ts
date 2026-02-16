import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MentorService } from '../../services/mentor.service';

@Component({
  selector: 'app-mentor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mentor.component.html',
  styleUrls: ['./mentor.component.scss']
})
export class MentorComponent {

  language = 'JavaScript';
  level = 'Beginner';

  explanation = '';
  problem = '';
  userCode = '';
  evaluation: any = null;

  loading = false;
  stage: 'setup' | 'learning' | 'result' = 'setup';

  constructor(private mentorService: MentorService) {}

  start() {
    this.loading = true;

    this.mentorService.startSession(this.language, this.level)
      .subscribe((res: { explanation: string; problem: string; }) => {
        this.explanation = res.explanation;
        this.problem = res.problem;
        this.stage = 'learning';
        this.loading = false;
      });
  }

  submit() {
    this.loading = true;

    this.mentorService.evaluateSolution({
      language: this.language,
      level: this.level,
      problem: this.problem,
      userCode: this.userCode
    }).subscribe((res: any) => {
      this.evaluation = res;
      this.stage = 'result';
      this.loading = false;
    });
  }

  nextTopic() {
    this.stage = 'setup';
    this.userCode = '';
    this.evaluation = null;
  }
}
