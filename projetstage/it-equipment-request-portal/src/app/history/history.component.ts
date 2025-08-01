import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {
  resolvedRequests: any[] = [];
  filteredResolvedRequests: any[] = [];
  
  adminId: number = 1; // Admin ID
  searchTerm: string = ''; // Déclaration de searchTerm
  selectedtype: string = ''; 
  selectedRequestDate: string = '';
  selectedDoneDate: string = '';
  selectedDuration: number | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    // Récupère adminId depuis localStorage
    const admin = JSON.parse(localStorage.getItem('user') || '{}');
   this.adminId = +localStorage.getItem('userId')!;
    console.log('Admin ID:', this.adminId); // for debugging

    if (!this.adminId) {
      console.error('Admin ID non trouvé dans localStorage');
      return; // Arrêter si adminId est invalide
    }

    // Charger l'historique
    this.loadHistory();
  }

  loadHistory(): void {
    // Vérifie si la route pour les demandes résolues est correcte
    const url = `http://localhost:3000/api/admin-requests/history/${this.adminId}`;

    this.http.get<any[] | { message: string }>(url).subscribe({
      next: (data) => {
        if ((data as { message: string }).message) {
          this.resolvedRequests = []; // Aucun historique trouvé
        } else {
          this.resolvedRequests = data as any[]; // Liste des requêtes résolues
          this.applyFilters();  // Appliquer les filtres au chargement
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement de l\'historique des requêtes:', err);
      }
    });
  }

  applyFilters(): void {
    this.filteredResolvedRequests = this.resolvedRequests.filter(req => {
      const matchesSearch = !this.searchTerm || req.item.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchestype = !this.selectedtype|| req.request_type === this.selectedtype;
      const matchesRequestDate = !this.selectedRequestDate || req.created_at.startsWith(this.selectedRequestDate);
      const matchesDoneDate = !this.selectedDoneDate || req.done_date.startsWith(this.selectedDoneDate);
      const matchesDuration = this.selectedDuration == null || req.duration === this.selectedDuration;

      return matchesSearch && matchestype && matchesRequestDate && matchesDoneDate && matchesDuration;
    });
  }

  // Appelée quand on change un filtre
  onSearch(): void {
    this.applyFilters();
  }

  // Appliquer les filtres à chaque modification
  onFilterChange(): void {
    this.applyFilters();
  }

    resetFilters(): void {
    this.searchTerm = ''; 
    this.selectedtype = ''
  this.selectedRequestDate = '';
  this.selectedDoneDate = '';
  this.selectedDuration=null;
    this.applyFilters();  // Reset filters to the parent component
  }
}
