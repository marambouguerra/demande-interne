// src/app/add-rq/add-rq.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestsService, CreateRequestPayload, UpdateRequestPayload, RequestItem } from '../services/requests.service';

@Component({
  selector: 'app-add-rq',
  templateUrl: './add-rq.component.html',
  styleUrls: ['./add-rq.component.css']
})
export class AddRqComponent implements OnInit {
  requestForm = {
    request_type: '',
    item: '',
    expected_date: '',
    description: ''
  };

  editMode = false; // Flag for edit mode
  requestId?: number;

  types = ['Purchase', 'Repair', 'Software'];

  constructor(
    private svc: RequestsService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  today: string = '';

ngOnInit(): void {
  // Set min date to today
  const now = new Date();
  this.today = now.toISOString().split('T')[0];

  const idParam = this.route.snapshot.paramMap.get('id');
  if (idParam) {
    this.editMode = true;
    this.requestId = +idParam;

    this.svc.get(this.requestId).subscribe({
      next: (req: RequestItem) => {
        this.requestForm = {
          request_type: req.request_type,
          item: req.item,
          expected_date: req.expected_date.split('T')[0],
          description: req.description
        };
      },
      error: (err) => {
        console.error('Could not load request', err);
        alert('Failed to load request for editing.');
      }
    });
  }
}


  onSubmit(): void {
  const selectedDate = new Date(this.requestForm.expected_date);
  const todayDate    = new Date();

  // Remove time from today's date
  todayDate.setHours(0, 0, 0, 0);

  if (selectedDate < todayDate) {
    alert('Expected date cannot be in the past.');
    return; // stop the submit
  }

  if (this.editMode && this.requestId != null) {
    const payload: UpdateRequestPayload = {
      request_type:  this.requestForm.request_type,
      item:          this.requestForm.item,
      expected_date: this.requestForm.expected_date,
      description:   this.requestForm.description
    };
    this.svc.update(this.requestId, payload).subscribe({
      next: () => this.router.navigate(['/user-request']),
      error: err => {
        console.error('Update failed', err);
        alert('Could not update request.');
      }
    });

  } else {
    const userId = Number(localStorage.getItem('userId'));
    const payload: CreateRequestPayload = {
      user_id:       userId,
      request_type:  this.requestForm.request_type,
      item:          this.requestForm.item,
      expected_date: this.requestForm.expected_date,
      description:   this.requestForm.description
    };
    this.svc.create(payload).subscribe({
      next: () => this.router.navigate(['/user-request']),
      error: err => {
        console.error('Create failed', err);
        alert('Could not create request.');
      }
    });
  }
}

  onReset(): void {
    this.requestForm = {
      request_type: '',
      item: '',
      expected_date: '',
      description: ''
    };
  }

  onBack(): void {
    this.router.navigate(['/user-request']);
  }
}
