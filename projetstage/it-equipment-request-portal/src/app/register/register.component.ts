// src/app/register/register.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface RegisterModel {
  first_name: string;
  last_name:  string;
  email:      string;
  phone:      string;
  password:   string;
  department: string;
  role:       string;
  newsletter: boolean;
  terms:      boolean;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  // form model
  model: RegisterModel = {
    first_name: '',
    last_name:  '',
    email:      '',
    phone:      '',
    password:   '',
    department: '',
    role:       'user',     // default
    newsletter: false,
    terms:      false
  };

  // department options
  departments = ['IT', 'HR', 'Finance', 'Sales', 'Support'];

  // UI feedback
  success?: string;
  error?: string;

  // single constructor handling both services
  constructor(
    private auth: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // read ?role=admin or ?role=user from URL
    this.route.queryParams.subscribe(params => {
      this.model.role = params['role'] || 'user';
    });
  }

  onSubmit(): void {
    this.success = undefined;
    this.error   = undefined;

    this.auth.register(this.model).subscribe({
      next: res  => this.success = `User #${res.id} created successfully!`,
      error: err => this.error   = err.error?.message || 'Registration failed.'
    });
  }
}
