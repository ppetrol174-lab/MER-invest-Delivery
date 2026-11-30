










import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, catchError, of, finalize } from 'rxjs';
import { AppUser } from '../models/user.model';
import { ThemeService } from './theme.service';
import { environment } from '../../../environments/environment';
type User = AppUser & { avatar: string };
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);
  private readonly _isLoggedIn = signal(false);
  private readonly _currentUser = signal<User | null>(null);
  private readonly _isCheckingSession = signal(false);
  readonly isLoggedIn = this._isLoggedIn.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly isCheckingSession = this._isCheckingSession.asReadonly();
  private normalizeUser(user?: Partial<User> | null): User | null {
    if (!user) return null;
    return {
      id: user.id ?? 0,
      username: user.username ?? '',
      fullName: user.fullName ?? '',
      email: user.email ?? '',
      status: user.status ?? 'active',
      createdAt: user.createdAt ?? '',
      permission: user.permission ?? '',
      avatar: user.avatar ?? localStorage.getItem('avatar') ?? ''
    };
  } private csrfCookie(): Observable<unknown> {
    return this.http.get(`${environment.apiUrl}/sanctum/csrf-cookie`,
      { withCredentials: true });
  } checkSession(): Observable<boolean> {
    this._isCheckingSession.set(true);
    return this.http.get<any>(`${environment.apiUrl}/api/user`,
      { withCredentials: true }).pipe(map(response => {
        const user = this.normalizeUser(response.user ?? response);
        this._currentUser.set(user); this._isLoggedIn.set(!!user);
        return !!user;
      }),
        catchError(() => {
          this._currentUser.set(null); this._isLoggedIn.set(false);
          return of(false);
        }), finalize(() => this._isCheckingSession.set(false)));
  }

  login(
    username: string,
    password: string,
    departmentPassword: string
  ): Observable<boolean> {

    return this.csrfCookie().pipe(
      switchMap(() => this.http.post<any>(
        `${environment.apiUrl}/api/login`,
        {
          username,
          password,
          department_password: departmentPassword
        },
        { withCredentials: true }
      )),

      map(response => {
        const user = this.normalizeUser(response.user);

        if (!user) return false;

        this.themeService.setTheme('default');
        this._currentUser.set(user);
        this._isLoggedIn.set(true);

        return true;
      })
    );




  } updateAvatar(avatar: string): void {
    const currentUser = this._currentUser();
    if (!currentUser) return;
    this._currentUser.set({ ...currentUser, avatar });
    localStorage.setItem('avatar', avatar);
  } logout(): void {
    this.http.post(`${environment.apiUrl}/api/logout`,
      {}, { withCredentials: true }).pipe(catchError(() => of(null))).subscribe(() => {
        this.finishLogout();
      });
  } private finishLogout(): void {
    this.themeService.setTheme('default');
    this._isLoggedIn.set(false);
    this._currentUser.set(null); this.router.navigate(['/login']);
  }
}