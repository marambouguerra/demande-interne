import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminInfoHomeComponent } from './admin-info-home.component';

describe('AdminInfoHomeComponent', () => {
  let component: AdminInfoHomeComponent;
  let fixture: ComponentFixture<AdminInfoHomeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminInfoHomeComponent]
    });
    fixture = TestBed.createComponent(AdminInfoHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
