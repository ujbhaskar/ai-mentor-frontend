import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, ViewChild, ElementRef } from '@angular/core';
import { MentorService } from '../../services/mentor.service';

import { EditorState } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightActiveLine
} from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import loader from '@monaco-editor/loader';

@Component({
  selector: 'app-mentor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mentor.component.html',
  styleUrls: ['./mentor.component.scss']
})
export class MentorComponent {
  loadingMessage = '';
  language = 'JavaScript';
  level = 'Beginner';

  explanation = '';
  problem = '';
  userCode = '';
  evaluation: any = null;

  loading = false;
  stage: 'setup' | 'learning' | 'result' = 'setup';

  private editorView?: EditorView;
  private editorElement?: ElementRef;

  constructor(private mentorService: MentorService) {}

  // ==========================
  // Angular-safe ViewChild setter
  // ==========================
  @ViewChild('editor')
  set editor(content: ElementRef | undefined) {
    if (content) {
      this.editorElement = content;
      this.initEditor();
    }
  }

  // ==========================
  // INIT EDITOR
  // ==========================
  private initEditor() {

    if (!this.editorElement) return;

    // Destroy old instance if exists
    if (this.editorView) {
      this.editorView.destroy();
    }

    const state = EditorState.create({
      doc: '',
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        keymap.of(defaultKeymap),
        javascript(),
        oneDark,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            this.userCode = update.state.doc.toString();
          }
        })
      ]
    });

    this.editorView = new EditorView({
      state,
      parent: this.editorElement.nativeElement
    });
  }

  // ==========================
  // START SESSION
  // ==========================
  start() {
    this.loading = true;
    this.loadingMessage = 'Generating your coding challenge';
    this.mentorService.startSession(this.language, this.level)
      .subscribe({
        next: (res: { explanation: string; problem: string }) => {
          this.explanation = res.explanation;
          this.problem = res.problem;
          this.stage = 'learning';
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  // ==========================
  // SUBMIT SOLUTION
  // ==========================
  submit() {
    this.loading = true;
    this.loadingMessage = 'Evaluating your solution';
    this.mentorService.evaluateSolution({
      language: this.language,
      level: this.level,
      problem: this.problem,
      userCode: this.userCode
    }).subscribe({
      next: (res: any) => {
        this.evaluation = res;
        this.stage = 'result';
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ==========================
  // NEXT TOPIC
  // ==========================
  nextTopic() {

    this.loading = true;
    this.loadingMessage = 'Generating your next coding challenge';
    const previousTopic = this.problem;

    // Clean editor before switching stage
    if (this.editorView) {
      this.editorView.destroy();
      this.editorView = undefined;
    }

    this.userCode = '';
    this.evaluation = null;

    this.mentorService.nextTopic({
      language: this.language,
      level: this.level,
      previousTopic: previousTopic
    }).subscribe({
      next: (res: any) => {
  
        this.explanation = res.explanation;
        this.problem = res.problem;
        this.stage = 'learning';
        this.loading = false;
  
        setTimeout(() => {
          this.initEditor();
        });
  
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
