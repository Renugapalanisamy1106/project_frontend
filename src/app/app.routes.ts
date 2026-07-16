import { Routes } from '@angular/router';
import { LoginComponent } from './modules/auth/login.component';
import { RegisterComponent } from './modules/auth/register.component';
import { ForgotPasswordComponent } from './modules/auth/forgot-password.component';
import { ResetPasswordComponent } from './modules/auth/reset-password.component';
import { LayoutComponent } from './shared/components/layout/layout.component';
import { DashboardComponent } from './modules/dashboard/dashboard.component';
import { IncomeComponent } from './modules/income/income.component';
import { ExpenseComponent } from './modules/expense/expense.component';
import { BudgetComponent } from './modules/budget/budget.component';
import { SavingsComponent } from './modules/savings/savings.component';
import { InvestmentsComponent } from './modules/investments/investments.component';
import { LoansComponent } from './modules/loans/loans.component';
import { ReportsComponent } from './modules/reports/reports.component';
import { ProfileComponent } from './modules/profile/profile.component';
import { NotificationsComponent } from './modules/notifications/notifications.component';
import { AdminComponent } from './modules/admin/admin.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'auth/forgot-password', component: ForgotPasswordComponent },
  { path: 'auth/reset-password', component: ResetPasswordComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'income', component: IncomeComponent },
      { path: 'expenses', component: ExpenseComponent },
      { path: 'budgets', component: BudgetComponent },
      { path: 'savings', component: SavingsComponent },
      { path: 'investments', component: InvestmentsComponent },
      { path: 'loans', component: LoansComponent },
      { path: 'reports', component: ReportsComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'admin', component: AdminComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
