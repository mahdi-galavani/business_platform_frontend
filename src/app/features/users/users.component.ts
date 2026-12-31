import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformApi, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { IconComponent } from '../../shared/ui/icon.component';
import { formatJalaliValue, toLatinDigits } from '../../shared/date/jalali';

type RoleOption = { id: string; roleKey: string };

type UserRow = {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  address: string | null;
  nationalId: string | null;
  description: string | null;
  enabled: boolean;
  active: boolean;
  createdAt: string | null;
  roles: RoleOption[];
};

type UserForm = {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  nationalId: string;
  description: string;
  enabled: boolean;
  roleIds: string[];
};

const USERNAME_PATTERN = /^[a-zA-Z0-9._@+\-]{1,200}$/;
const NATIONAL_ID_PATTERN = /^[0-9]{10}$/;
const MIN_PASSWORD_LENGTH = 12;

function emptyForm(): UserForm {
  return {
    username: '', password: '', firstName: '', lastName: '', phoneNumber: '', address: '',
    nationalId: '', description: '', enabled: true, roleIds: []
  };
}

@Component({
  selector: 'app-users',
  imports: [GridActionsComponent, FormsModule, IconComponent],
  templateUrl: './users.component.html'
})
export class UsersComponent {
  private readonly feedback = inject(OperationFeedback);
  private readonly api = inject(PlatformApi);
  private readonly auth = inject(AuthSession);

  readonly users = signal<UserRow[]>([]);
  readonly roles = signal<RoleOption[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly search = signal('');

  readonly formOpen = signal(false);
  readonly editing = signal<UserRow | null>(null);
  readonly formError = signal('');
  readonly busy = signal(false);
  form: UserForm = emptyForm();

  readonly deleteTarget = signal<UserRow | null>(null);
  readonly deleteError = signal('');
  readonly deleteBusy = signal(false);

  readonly currentUserId = computed(() => this.auth.currentUser()?.userId ?? '');
  readonly editingSelf = computed(() => {
    const target = this.editing();
    return !!target && target.id === this.currentUserId();
  });

  readonly filtered = computed(() => {
    const needle = this.search().trim().toLowerCase();
    const rows = this.users();
    if (!needle) return rows;
    return rows.filter(user => [
      user.username, user.firstName, user.lastName, user.phoneNumber,
      ...user.roles.map(role => role.roleKey), ...user.roles.map(role => this.roleLabel(role.roleKey))
    ].some(value => (value ?? '').toLowerCase().includes(needle)));
  });

  constructor() {
    this.load();
    this.loadRoles();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<UserRow[]>('/users').subscribe({
      next: rows => {
        this.users.set(rows ?? []);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      }
    });
  }

  loadRoles(): void {
    this.api.get<RoleOption[]>('/users/roles').subscribe({
      next: roles => this.roles.set(roles ?? []),
      error: err => { if (!this.error()) this.error.set(errorMessage(err)); }
    });
  }

  roleLabel(roleKey: string): string {
    return roleKey === 'tenant_admin' ? 'مدیر سازمان' : roleKey;
  }

  isSelf(user: UserRow): boolean {
    return user.id === this.currentUserId();
  }

  fullName(user: UserRow): string {
    return [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';
  }

  date(value: string | null): string {
    return value ? formatJalaliValue(value) : '—';
  }

  openCreate(): void {
    this.message.set('');
    this.editing.set(null);
    this.form = emptyForm();
    this.formError.set('');
    this.formOpen.set(true);
  }

  openEdit(user: UserRow): void {
    this.message.set('');
    this.editing.set(user);
    this.form = {
      username: user.username,
      password: '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      phoneNumber: user.phoneNumber ?? '',
      address: user.address ?? '',
      nationalId: user.nationalId ?? '',
      description: user.description ?? '',
      enabled: user.enabled && user.active,
      roleIds: user.roles.map(role => role.id)
    };
    this.formError.set('');
    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.busy()) return;
    this.formOpen.set(false);
    this.editing.set(null);
    this.formError.set('');
  }

  toggleRole(roleId: string, checked: boolean): void {
    if (this.editingSelf()) return;
    const ids = new Set(this.form.roleIds);
    if (checked) ids.add(roleId);
    else ids.delete(roleId);
    this.form.roleIds = Array.from(ids);
  }

  submit(): void {
    if (this.busy()) return;
    const editing = this.editing();
    const self = this.editingSelf();
    const username = this.form.username.trim();
    const password = this.form.password;
    const nationalId = toLatinDigits(this.form.nationalId.trim());
    const roleIds = editing && self ? editing.roles.map(role => role.id) : [...this.form.roleIds];

    if (!username) {
      this.formError.set('نام کاربری را وارد کنید.');
      return;
    }
    if (!USERNAME_PATTERN.test(username)) {
      this.formError.set('نام کاربری باید ۱ تا ۲۰۰ نویسه لاتین (حروف، عدد یا . _ @ + -) باشد.');
      return;
    }
    if (!editing && !password) {
      this.formError.set('گذرواژه را وارد کنید.');
      return;
    }
    if (password && password.length < MIN_PASSWORD_LENGTH) {
      this.formError.set('گذرواژه باید حداقل ۱۲ کاراکتر باشد.');
      return;
    }
    if (nationalId && !NATIONAL_ID_PATTERN.test(nationalId)) {
      this.formError.set('کد ملی باید ۱۰ رقم باشد.');
      return;
    }
    if (!roleIds.length) {
      this.formError.set('حداقل یک نقش برای کاربر انتخاب کنید.');
      return;
    }

    const enabled = self ? true : this.form.enabled;
    const payload = {
      username,
      password: password ? password : null,
      firstName: this.form.firstName.trim() || null,
      lastName: this.form.lastName.trim() || null,
      phoneNumber: toLatinDigits(this.form.phoneNumber.trim()) || null,
      address: this.form.address.trim() || null,
      nationalId: nationalId || null,
      description: this.form.description.trim() || null,
      enabled,
      active: enabled,
      roleIds
    };

    this.busy.set(true);
    this.formError.set('');
    const request = editing
      ? this.api.send<UserRow>('PUT', `/users/${editing.id}`, payload)
      : this.api.send<UserRow>('POST', '/users', payload);
    request.subscribe({
      next: user => {
        this.busy.set(false);
        this.formOpen.set(false);
        this.editing.set(null);
        this.feedback.show(editing
          ? `کاربر «${user.username}» با موفقیت ویرایش شد.`
          : `کاربر «${user.username}» با موفقیت ایجاد شد.`);
        this.load();
      },
      error: err => {
        this.busy.set(false);
        this.feedback.show(errorMessage(err), true);
      }
    });
  }

  openDelete(user: UserRow): void {
    if (this.isSelf(user)) return;
    this.message.set('');
    this.deleteError.set('');
    this.deleteTarget.set(user);
  }

  closeDelete(): void {
    if (this.deleteBusy()) return;
    this.deleteTarget.set(null);
    this.deleteError.set('');
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set('');
    this.api.send<void>('DELETE', `/users/${target.id}`).subscribe({
      next: () => {
        this.deleteBusy.set(false);
        this.deleteTarget.set(null);
        this.feedback.show(`کاربر «${target.username}» از سازمان حذف شد.`);
        this.load();
      },
      error: err => {
        this.deleteBusy.set(false);
        this.feedback.show(errorMessage(err), true);
      }
    });
  }
}
