import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService, LoginResponse } from '../services/auth.service';
import { NgForm } from '@angular/forms';

interface LoginModel {
  email:    string;
  password: string;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  model: LoginModel = { email: '', password: '' };
  error?:  string;
  success?: string;
  role = 'user';

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // pick up ?role=user or ?role=admin
    this.route.queryParams.subscribe(params => {
      this.role = params['role'] || 'user';
    });
  }

  onSubmit(f:NgForm): void {
    this.error   = undefined;
    this.success = undefined;

    this.auth.login(this.model).subscribe({
      next: (res: LoginResponse) => {
        // 1) persist for future API calls
        localStorage.setItem('userId',   res.id.toString());
        localStorage.setItem('userRole', res.role);

        // 2) show a quick success message
        this.success = 'Login successful!';

        // 3) after a short delay, navigate based on role
        setTimeout(() => {
          if (res.role === 'user') {
            this.router.navigate(['/user-request']);
          } else {
            this.router.navigate(['/admin-home']);
          }
        }, 500);
      },
      error: (err: any): void => {
        this.error = err.error?.message || 'Login failed.';
      }
    });
  }
}
