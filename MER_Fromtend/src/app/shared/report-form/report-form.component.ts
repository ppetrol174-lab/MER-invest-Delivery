import { Component, input, output, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-report-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './report-form.component.html',
  styleUrl: './report-form.component.scss'
})
export class ReportFormComponent {
  readonly fields = input.required<any[]>();
  readonly submitLabel = input(' عرض التقرير   ');
  readonly submit = output<Record<string, any>>();
  readonly reset = output<void>();

  form: FormGroup;
  dropdownOpen: Record<string, boolean> = {};

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({});
  }

  buildForm(): void {
    this.form = this.fb.group({});
    this.dropdownOpen = {};
    this.fields().forEach(field => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      const initial = field.value ?? '';
      this.form.addControl(field.name, this.fb.control(initial, validators));
      this.dropdownOpen[field.name] = false;
    });
  }

  toggleDropdown(fieldName: string): void {
    Object.keys(this.dropdownOpen).forEach(key => {
      this.dropdownOpen[key] = key === fieldName ? !this.dropdownOpen[key] : false;
    });
  }

  selectOption(fieldName: string, value: string): void {
    this.form.get(fieldName)?.setValue(value);
    this.dropdownOpen[fieldName] = false;
  }

  ngOnInit(): void {
    this.buildForm();
  }

  onSubmit(event?: Event): void {
    event?.preventDefault();









    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }



    const payload = this.form.getRawValue();
    this.submit.emit(payload);
  }



  onReset(): void {
    this.form.reset();
    this.reset.emit();
  }
}
