import { Component, signal, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-account',
  standalone: true,
  templateUrl: './account.component.html',
  styleUrl: './account.component.scss'
})



export class AccountComponent implements OnInit {
  readonly previewUrl = signal<string | null>(null);

  constructor(private readonly auth: AuthService) { }
  get user() {
    return this.auth.currentUser();
  }

  ngOnInit(): void {
    const avatar =
      this.auth.currentUser()?.avatar || localStorage.getItem('avatar');

    if (avatar) {
      this.previewUrl.set(avatar);
    }
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSize = 2 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      alert('يسمح فقط بصور JPG وPNG وWebP');
      input.value = '';
      return;
    }

    if (file.size > maxSize) {
      alert('حجم الصورة يجب ألا يتجاوز 2 ميغابايت');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {



      const result = reader.result;

      if (typeof result !== 'string') return;

      this.previewUrl.set(result);

      try {

        this.auth.updateAvatar(result);

      } catch {
        alert('تعذر حفظ الصورة حاول استخدام صورة أصغر');
      }
    };

    reader.onerror = () => {
      alert('تعذر تحميل الصورة');
    };

    reader.readAsDataURL(file);
  }
}