import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRqComponent } from './user-rq.component';

describe('UserRqComponent', () => {
  let component: UserRqComponent;
  let fixture: ComponentFixture<UserRqComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserRqComponent]
    });
    fixture = TestBed.createComponent(UserRqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
