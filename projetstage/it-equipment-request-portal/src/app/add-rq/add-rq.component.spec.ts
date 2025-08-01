import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRqComponent } from './add-rq.component';

describe('AddRqComponent', () => {
  let component: AddRqComponent;
  let fixture: ComponentFixture<AddRqComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddRqComponent]
    });
    fixture = TestBed.createComponent(AddRqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
