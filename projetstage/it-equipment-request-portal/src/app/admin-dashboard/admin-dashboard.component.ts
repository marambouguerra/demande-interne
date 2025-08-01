import { Component, OnInit } from '@angular/core';
import { AdminRequestsService } from '../services/admin-requests.service';  // Assuming service for backend calls

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  totalRequests: number = 0;
  resolvedRequests: number = 0;
  pendingRequests: number = 0;
  inProgressRequests: number = 0;
  requestsToday: number = 0;
  requestsThisMonth: number = 0;
 
  averageDuration: number = 0;
requestTypes: any[] = []; // Array to hold request type counts
  resolvedPercent: number = 0;
  pendingPercent: number = 0;
  inProgressPercent: number = 0;

  constructor(private adminRequestsService: AdminRequestsService) {}

  ngOnInit(): void {
    this.getRequestsData();
  }

getRequestsData() {
  this.adminRequestsService.getRequestsData().subscribe((data: any) => {
    this.totalRequests = data.totalRequests;
    this.resolvedRequests = data.resolvedRequests;
    this.pendingRequests = data.pendingRequests;
    this.inProgressRequests = data.inProgressRequests;
    this.requestsToday = data.requestsToday;
    this.requestsThisMonth = data.requestsThisMonth;
    
    this.requestTypes = data.requestTypes; // Set request types
    this.averageDuration = data.averageDuration;

    // Calculate percentages
    this.resolvedPercent = (this.resolvedRequests / this.totalRequests) * 100 || 0;
    this.pendingPercent = (this.pendingRequests / this.totalRequests) * 100 || 0;
    this.inProgressPercent = (this.inProgressRequests / this.totalRequests) * 100 || 0;
  });
}


}
