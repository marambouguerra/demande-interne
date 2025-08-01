import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class AdminRequestsService {
  private apiUrl = 'http://localhost:3000/api/admin-requests'; // The backend URL
 private apiUrl2 = 'http://localhost:3000/api/admin-info'; // The backend URL
  private apiUrl3 = 'http://localhost:3000/api/admin-dashboard'; //
  adminId: number = 1; 
  constructor(private http: HttpClient) {}

  // Fetch requests for a given admin ID
  getRequests(adminId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${adminId}`);
  }
 getRequestHistory(adminId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/history/${adminId}`);
}

updateRequestStatus(requestId: number, newStatus: string, adminId: string): Observable<any> {
  const body = { newStatus, adminId }; // Include both newStatus and adminId in the body
  return this.http.put<any>(`${this.apiUrl}/${requestId}/status`, body); // Send the body in the PUT request
}
getAdminName(adminId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl2}/${adminId}`);
  }
  
getRequestsFiltered(adminId: number, filters: any): Observable<any> {
  let params = new HttpParams().set('adminId', adminId.toString());

  if (filters.search)        params = params.set('search', filters.search);
  if (filters.status)        params = params.set('status', filters.status);
  if (filters.type)          params = params.set('type', filters.type);
  if (filters.requestDate)   params = params.set('created_at', filters.requestDate);
  if (filters.expectedDate)  params = params.set('expected_date', filters.expectedDate);

  return this.http.get<any[]>(`${this.apiUrl}`, { params });
}
getRequestsData(): Observable<any> {
    const admin = JSON.parse(localStorage.getItem('user') || '{}');// Get admin ID from localStorage
  this.adminId = admin.id;
      this.adminId = +localStorage.getItem('userId')!;
  return this.http.get<any[]>(`${this.apiUrl3}?adminId=${this.adminId}`);  // Append the adminId in the query string
}

  // Update the request status
}
