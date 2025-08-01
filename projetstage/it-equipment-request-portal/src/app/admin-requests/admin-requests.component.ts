import { Component, OnInit } from '@angular/core';
import { AdminRequestsService } from '../services/admin-requests.service';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { RequestsService, RequestItem } from '../services/requests.service';

@Component({
  selector: 'app-admin-requests',
  templateUrl: './admin-requests.component.html',
  styleUrls: ['./admin-requests.component.css']
})
export class AdminRequestsComponent implements OnInit {
  requests: any[] = [];
  filteredRequests: any[] = []; // Filtered requests
  adminId: number = 1;  // This should be dynamically set after login
  dropdownStatus: { [key: number]: boolean } = {}; // Manage dropdown visibility for each request
  firstName = '';
  lastName = '';

  // Filter variables
  searchTerm = '';
  selectedStatus = '';
  selectedType = '';
  selectedRequestDate = '';
  selectedExpectedDate = '';

  constructor(
    private AdminRequestsService: AdminRequestsService, 
    private route: ActivatedRoute, 
    private http: HttpClient,
     private svc: RequestsService
  ) {}

  ngOnInit(): void {
    const admin = JSON.parse(localStorage.getItem('user') || '{}');
    this.adminId = admin.id;
    // ✅ Retrieve admin ID from localStorage (set at login)
    this.adminId = +localStorage.getItem('userId')!;
    console.log('Admin ID:', this.adminId); // for debugging
    // Fetch requests for this admin
    this.AdminRequestsService.getRequests(this.adminId).subscribe(data => {
      this.requests = data;
      this.applyFilters(); // Apply filters on initial load
    }, error => {
      console.error('Error loading requests:', error);
    });
  }

  // Apply filters to the requests
applyFilters(): void {
    this.filteredRequests = this.requests.filter(req => {
        const matchesSearch = !this.searchTerm || req.item.toLowerCase().includes(this.searchTerm.toLowerCase());
        const matchesStatus = !this.selectedStatus || req.status === this.selectedStatus;
        const matchesType = !this.selectedType || req.request_type === this.selectedType;
        const matchesReqDate = !this.selectedRequestDate || req.created_at?.startsWith(this.selectedRequestDate);
        const matchesExpDate = !this.selectedExpectedDate || req.expected_date?.startsWith(this.selectedExpectedDate);

        return matchesStatus && matchesType && matchesReqDate && matchesExpDate && matchesSearch;
    });
}


  // Reset all filters
  resetFilters(): void {
    this.selectedStatus = '';
    this.selectedType = '';
    this.selectedRequestDate = '';
    this.selectedExpectedDate = '';
    this.searchTerm ='';
    this.applyFilters(); // Apply the filters after resetting
  }

  // Handle the search change
onSearch(term: string): void {
  this.searchTerm = term;
  const filters = {
    status: this.selectedStatus,
    type: this.selectedType,
    requestDate: this.selectedRequestDate,
    expectedDate: this.selectedExpectedDate,
    search: term  // 👈 pass search explicitly
  };
  this.onFiltersChanged(filters);
}


  // Fetch requests based on search term
  load(): void {
    this.AdminRequestsService.getRequests(this.adminId).subscribe(data => {
      this.requests = data;
      this.applyFilters(); // Apply filters after data load
    }, error => {
      console.error('Error loading requests:', error);
    });
  }

  // Update the status of a request
  updateStatus(requestId: number, status: string): void {
    const adminId = localStorage.getItem('userId');  // Get the admin ID from localStorage
    if (!adminId) {
      console.error('Admin not logged in');
      return;
    }

    this.AdminRequestsService.updateRequestStatus(requestId, status, adminId).subscribe({
      next: () => {
        // Refresh data after status update
        this.ngOnInit();  // Re-fetch data or do something to refresh the UI
      },
      error: (err) => {
        console.error('Status update failed', err);
      }
    });
  }

  // Toggle dropdown visibility
  toggleDropdown(requestId: number): void {
    this.dropdownStatus[requestId] = !this.dropdownStatus[requestId];
  }

  // Close dropdown
  closeDropdown(requestId: number): void {
    this.dropdownStatus[requestId] = false;
  }

  // Check if the dropdown for a particular request is open
  isDropdownOpen(requestId: number): boolean {
    return this.dropdownStatus[requestId];
  }

  // Apply filters to the requests (from the filter section)
onFiltersChanged(filters: any): void {
  this.selectedStatus = filters.status;
  this.selectedType = filters.type;
  this.selectedRequestDate = filters.requestDate;
  this.selectedExpectedDate = filters.expectedDate;

  // 👇 Add this line to include search term
  filters.search = this.searchTerm;

  this.AdminRequestsService.getRequestsFiltered(this.adminId, filters).subscribe(data => {
    this.requests = data;
    this.filteredRequests = data;
  }, error => {
    console.error('Erreur lors du chargement des requêtes filtrées', error);
  });
}



} 

