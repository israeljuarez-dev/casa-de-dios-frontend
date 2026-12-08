import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@modules/auth/services/auth.service';
import { TokenService } from '@core/auth/services/token.service';
import { LoginHero } from '@modules/login/components/login-hero/login-hero';

/** Tiempo que se muestra el estado de éxito antes de redirigir al home. */
const REDIRECT_DELAY_MS = 1200;

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    LoginHero
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {

  private authService = inject(AuthService);

  private tokenService = inject(TokenService);

  private router = inject(Router);

  private destroyRef = inject(DestroyRef);

  usernameOrEmail = signal<string>('');

  password = signal<string>('');

  isPasswordVisible = signal<boolean>(false);

  loginSucceeded = signal<boolean>(false);

  isLoading = this.authService.isLoading;

  errorMessage = this.authService.error;

  /** Mantiene el estado "Ingresando" desde el envío hasta la redirección. */
  isSubmitting = computed(() => this.isLoading() || this.loginSucceeded());

  constructor() {
    effect(() => {
      if (this.tokenService.isAuthenticated() && !this.loginSucceeded()) {
        this.loginSucceeded.set(true);
        this.scheduleRedirectToHome();
      }
    });
  }

  onSubmit(): void {
    this.authService.login(this.usernameOrEmail(), this.password());
  }

  togglePasswordVisibility(): void {
    this.isPasswordVisible.update((visible) => !visible);
  }

  private scheduleRedirectToHome(): void {
    const timeoutId = setTimeout(() => {
      this.router.navigate(['/home']);
    }, REDIRECT_DELAY_MS);

    this.destroyRef.onDestroy(() => clearTimeout(timeoutId));
  }
}