import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MentorService {

  private baseUrl = 'http://localhost:3000/api/mentor';

  constructor(private http: HttpClient) {}

  startSession(language: string, level: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/start`, {
      language,
      level
    });
  }

  evaluateSolution(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/evaluate`, payload);
  }

  nextTopic(payload: any) {
    return this.http.post(`${this.baseUrl}/next`, payload);
  }
  
}
