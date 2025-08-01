// src/app/user-rq/user-rq.component.ts

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RequestsService, RequestItem } from '../services/requests.service';

@Component({
  selector: 'app-user-rq',
  templateUrl: './user-rq.component.html',
  styleUrls: ['./user-rq.component.css']
})

export class UserRqComponent implements OnInit {
  requests: RequestItem[] = [];
  filteredRequests: RequestItem[] = [];

  searchTerm = '';
  selectedStatus: string = '';
  selectedType: string = '';
  selectedRequestDate: string = '';
  selectedExpectedDate: string = '';
  
  constructor(
    private svc: RequestsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
  }

  /** Fetch all requests from backend */
load(): void {
  this.svc.list(this.searchTerm).subscribe({
    next: (data: RequestItem[]) => {
      this.requests = data;
      this.applyFilters(); // filtre dès le chargement
    },
    error: (err: any) => console.error('Failed to load requests', err)
  });
}

  resetFilters(): void {
  this.selectedStatus = '';
  this.selectedType = '';
  this.selectedRequestDate = '';
  this.selectedExpectedDate = '';
  this.applyFilters();
}


  onSearch(term: string): void {
    this.searchTerm = term;
    this.load();
  }



  onDelete(id: number): void {
    const confirmDelete = confirm('Are you sure you want to delete this request?');
    if (!confirmDelete) return;

    this.svc.delete(id).subscribe({
      next: () => {
        this.requests = this.requests.filter(req => req.id !== id);
        this.applyFilters();  // Mettre à jour les résultats affichés
      },
      error: err => {
        console.error('Delete failed', err);
        alert('Request can only be deleted if it is Pending or Resolved.');
      }
    });
  }

  onAdd(): void {
    this.router.navigate(['/add-req']);
  }

  onEdit(req: RequestItem): void {
    if (req.status === 'Pending') {
      this.router.navigate(['/add-req', req.id]);
    } else {
      alert('Only Pending requests can be updated.');
    }
  }



   applyFilters(): void {
  this.filteredRequests = this.requests.filter(req => {
    const matchesStatus = !this.selectedStatus || req.status === this.selectedStatus;
    const matchesType   = !this.selectedType   || req.request_type === this.selectedType;
    const matchesReqDate = !this.selectedRequestDate ||
      req.created_at?.startsWith(this.selectedRequestDate);
    const matchesExpDate = !this.selectedExpectedDate ||
      req.expected_date?.startsWith(this.selectedExpectedDate);

    return matchesStatus && matchesType && matchesReqDate && matchesExpDate;
  });
}

  onFilter(): void {
    this.applyFilters();
  }
}
