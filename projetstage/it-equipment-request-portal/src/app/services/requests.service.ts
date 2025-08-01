// src/app/services/requests.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';



export interface RequestItem {
  id:           number;
  user_id:      number;
  request_type: string;
  item:         string;
  status:       string;
  description:  string;
  expected_date:string;
  created_at:   string;
}

export interface CreateRequestPayload {
  user_id:      number;
  request_type: string;
  item:         string;
  description:  string;
  expected_date:string;
}
export interface UpdateRequestPayload {
  request_type: string;
  item:         string;
  description:  string;
  expected_date:string;
}

@Injectable({ providedIn: 'root' })
export class RequestsService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  /** GET /api/requests?userId=…&role=…[&search=…] */
  list(search: string = ''): Observable<RequestItem[]> {
    let params = new HttpParams()
      .set('userId', localStorage.getItem('userId') || '')
      .set('role',   localStorage.getItem('userRole') || '');
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<RequestItem[]>(
      `${this.apiUrl}/requests`,
      { params }
    );
  }
  get(id: number): Observable<RequestItem> {
    return this.http.get<RequestItem>(`${this.apiUrl}/requests/${id}`);
  }


  /** POST /api/requests */
  create(payload: CreateRequestPayload): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(
      `${this.apiUrl}/requests`,
      payload
    );
  }
  update(id: number, payload: UpdateRequestPayload): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/requests/${id}`, payload);
  }
  delete(id: number) {
  return this.http.delete(`${this.apiUrl}/requests/${id}`);
}



 


}
