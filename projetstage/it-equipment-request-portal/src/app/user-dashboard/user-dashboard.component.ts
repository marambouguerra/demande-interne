import { Component, OnInit } from '@angular/core';
import { DashService } from 'src/app/services/dash.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css']
})
export class UserDashboardComponent implements OnInit {
  total = 0;
  done = 0;
  pending = 0;
  inprogress = 0;
userId:number=0;
  percentDone = 0;
  percentPending = 0;
  percentInProgress = 0;

  today = 0;
  thisMonth = 0;
  byType: { request_type: string; count: number }[] = [];
constructor(private dashService: DashService, private router: Router) {}
  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user.id;
    // ✅ Retrieve admin ID from localStorage (set at login)
    this.userId = +localStorage.getItem('userId')!;
    console.log('user ID:', this.userId); // for debugging
 
    this.dashService.getDashboardStats(this.userId).subscribe(
      data => {
        this.total = data.total;
        this.done = data.done;
        this.pending = data.pending;
        this.inprogress = data.inprogress;
        this.today = data.today;
        this.thisMonth = data.thisMonth;
        this.byType = data.byType;

        if (this.total > 0) {
          this.percentDone = Math.round((this.done / this.total) * 100);
          this.percentPending = Math.round((this.pending / this.total) * 100);
         this.percentInProgress = Math.round((this.inprogress / this.total) * 100);
console.log(this.percentInProgress = Math.round((this.inprogress / this.total) * 100))
        }
      },
      error => {
        console.error('Dashboard error:', error);
      }
    );
  }

  logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  this.router.navigate(['/home']);
}
}
