import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import{UserRqComponent} from './user-rq/user-rq.component';
import{AddRqComponent} from './add-rq/add-rq.component';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { AdminRequestsComponent } from './admin-requests/admin-requests.component';
import { HistoryComponent } from './history/history.component';
import { AdminInfoHomeComponent } from './admin-info-home/admin-info-home.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';

const routes: Routes = [
  { path: '', component: HomeComponent },   // Home page route
  { path: 'login', component: LoginComponent }, // Login page route
  { path: 'register', component: RegisterComponent }, // Register page route
  {path:'user-request', component:UserRqComponent},
   { path: 'user-dashboard',component: UserDashboardComponent },
   { path: 'add-req',component: AddRqComponent },
    { path: 'add-req/:id', component: AddRqComponent },
    { path: 'admin-home', component: AdminHomeComponent },
{ path: 'admin-info', component: AdminInfoHomeComponent },
 { path: 'admin-requests', component: AdminRequestsComponent },

   { path: 'admin-history', component: HistoryComponent },
      { path: 'admin-dashboard', component: AdminDashboardComponent},

     // edit mode
    { path: '**', redirectTo: '' }
  
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
