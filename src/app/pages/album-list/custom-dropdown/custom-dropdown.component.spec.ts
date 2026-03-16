import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomDropdownComponent } from './custom-dropdown.component';

describe('CustomDropdownComponent', () => {
  let component: CustomDropdownComponent;
  let fixture: ComponentFixture<CustomDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomDropdownComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomDropdownComponent);
    component = fixture.componentInstance;
    component.options = [
      { value: 'name', label: 'Sort by Name' },
      { value: 'date', label: 'Sort by Date' }
    ];
    component.selectedValue = 'name';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display selected label', () => {
    expect(component.selectedLabel).toBe('Sort by Name');
  });

  it('should toggle dropdown', () => {
    expect(component.isOpen).toBeFalse();
    component.toggleDropdown();
    expect(component.isOpen).toBeTrue();
    component.toggleDropdown();
    expect(component.isOpen).toBeFalse();
  });

  it('should select option', () => {
    spyOn(component.selectionChange, 'emit');
    component.selectOption('date');
    expect(component.selectedValue).toBe('date');
    expect(component.selectionChange.emit).toHaveBeenCalledWith('date');
    expect(component.isOpen).toBeFalse();
  });

  it('should close dropdown on document click outside', () => {
    component.isOpen = true;
    const outsideElement = document.createElement('div');
    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: outsideElement, enumerable: true });
    
    component.onDocumentClick(event);
    expect(component.isOpen).toBeFalse();
  });
});
