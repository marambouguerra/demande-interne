import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgChartsModule } from 'ng2-charts'; // <-- ajoute ceci
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { UserRqComponent } from './user-rq/user-rq.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { AddRqComponent } from './add-rq/add-rq.component';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { WelcomeBannerComponent } from './welcome-banner/welcome-banner.component';
import { AdminInfoHomeComponent } from './admin-info-home/admin-info-home.component';
import { AdminRequestsComponent } from './admin-requests/admin-requests.component';
import { HistoryComponent } from './history/history.component';
import { RequestFiltersComponent } from './request-filters/request-filters.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';







@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    UserRqComponent,
    UserDashboardComponent,
    AddRqComponent,
    AdminHomeComponent,
    WelcomeBannerComponent,
    AdminInfoHomeComponent,
    AdminRequestsComponent,
    HistoryComponent,
    RequestFiltersComponent,
    AdminDashboardComponent,
    
    

   
  ],
  imports: [
   BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    NgChartsModule
  ],
   providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
