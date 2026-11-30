import { Component, signal, OnInit }
  from '@angular/core';

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators }
  from '@angular/forms'; import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule], templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent
  implements OnInit {
  readonly loading = signal(false);
  readonly error = signal('');
  form!: FormGroup;
  constructor(private fb: FormBuilder,
    private auth: AuthService,
    private router: Router) { }
  ngOnInit(): void {
    this.form = this.fb.group({
      username: ['',
        Validators.required],
      password: ['',
        Validators.required],

      department_password: ['', Validators.required],
    });
  }
  onSubmit(): void {



    if (this.form.invalid || this.loading())
      return; this.loading.set(true); this.error.set('');
    const { username, password, department_password } = this.form.value;

    this.auth.login(username, password, department_password).subscribe({
      next: (success) => {


        if (success) {
          this.router.navigate(['/dashboard']);

        }

        else {
          this.error.set('بيانات الدخول غير صحيحة');

        } this.loading.set(false);

      }, error: (err) => {
        if (err.status === 401) {
          this.error.set('بيانات الدخول غير صحيحة');

        } else {

          this.error.set('حدث خطأ حاول مرة أخرى');

        } this.loading.set(false);
      }
    });
  }
}