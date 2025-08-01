import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-request-filters',
  templateUrl: './request-filters.component.html',
  styleUrls: ['./request-filters.component.css']
})
export class RequestFiltersComponent {
  // Filter variables
  searchTerm = '';
  selectedStatus = '';
  selectedType = '';
  selectedRequestDate = '';
  selectedExpectedDate = '';

  // Output event emitters to communicate with the parent component
  @Output() filtersChanged = new EventEmitter<any>();
  @Output() searchChanged = new EventEmitter<string>();

  // Apply filters when any filter is changed
  applyFilters(): void {
    this.filtersChanged.emit({
      status: this.selectedStatus,
      type: this.selectedType,
      requestDate: this.selectedRequestDate,
      expectedDate: this.selectedExpectedDate
    });
  }

  // Handle the search event
  onSearch(term: string): void {
    this.searchChanged.emit(term);
  }

  // Reset all filters
  resetFilters(): void {
    this.selectedStatus = '';
    this.selectedType = '';
    this.selectedRequestDate = '';
    this.selectedExpectedDate = '';
    this.applyFilters();  // Reset filters to the parent component
  }
}
