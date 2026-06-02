import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest, RegisterRequest } from '../../models/models';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  isLoginMode = true;
  loading = false;
  errorMsg = '';

  loginEmail = '';
  loginPassword = '';

  regNombre = '';
  regEmail = '';
  regPassword = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {

    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
    this.errorMsg = '';
  }

  onLogin(): void {
    this.loading = true;
    this.errorMsg = '';

    const request: LoginRequest = {
      email: this.loginEmail,
      password: this.loginPassword
    };

    this.authService.login(request).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.mensaje || 'Credenciales inválidas';
      }
    });
  }

  onRegister(): void {
    this.loading = true;
    this.errorMsg = '';

    const request: RegisterRequest = {
      nombre: this.regNombre,
      email: this.regEmail,
      password: this.regPassword
    };

    this.authService.register(request).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.mensaje || 'Error al registrar';
      }
    });
  }
}
