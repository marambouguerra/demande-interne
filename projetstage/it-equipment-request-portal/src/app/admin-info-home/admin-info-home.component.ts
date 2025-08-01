import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AdminRequestsService } from '../services/admin-requests.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-info-home',
  templateUrl: './admin-info-home.component.html',
  styleUrls: ['./admin-info-home.component.css']
})
export class AdminInfoHomeComponent {
  
adminId!: number;
  firstName = '';
  lastName = '';
 constructor(private AdminRequestsService: AdminRequestsService, private route: ActivatedRoute,private http: HttpClient) {}
ngOnInit(): void {
const admin = JSON.parse(localStorage.getItem('user') || '{}');
    const adminId = admin.id;


  
    // ✅ Retrieve admin ID from localStorage (set at login)
    this.adminId = +localStorage.getItem('userId')!;
    console.log('Admin ID:', this.adminId); // for debugging

this.AdminRequestsService.getAdminName(this.adminId).subscribe({
      next: (data) => {
        this.firstName = data.first_name;
        this.lastName = data.last_name;
      },
      error: (err) => {
        console.error('Error fetching admin info:', err);
      }
    });
  }

    
}


