import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { PlatformApi, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { moduleLabel, permissionLabel, roleLabel } from '../../core/access-labels';
import { IconComponent } from '../../shared/ui/icon.component';

type PermissionRow = { key: string; moduleKey: string; description: string; moduleEnabled: boolean };
type RoleRow = { id: string; roleKey: string; permissionKey: string | null; scope: string | null };
type UserRole = { id: string; roleKey: string };
type UserRow = {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  enabled: boolean;
  active: boolean;
  roles: UserRole[];
};
type RoleGroup = { id: string; roleKey: string; permissions: string[]; isAdmin: boolean };
type PermissionGroup = { moduleKey: string; moduleEnabled: boolean; permissions: PermissionRow[] };

const ROLE_KEY_PATTERN = /^[a-z][a-z0-9_-]{1,99}$/;

@Component({
  selector: 'app-access',
  imports: [GridActionsComponent, FormsModule, IconComponent],
  templateUrl: './access.component.html'
})
export class AccessComponent {
  private readonly feedback = inject(OperationFeedback);
  private readonly api = inject(PlatformApi);
  private readonly auth = inject(AuthSession);

  readonly permissions = signal<PermissionRow[]>([]);
  readonly roleRows = signal<RoleRow[]>([]);
  readonly users = signal<UserRow[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly busyKey = signal('');

  readonly editorOpen = signal(false);
  readonly editingRole = signal<RoleGroup | null>(null);
  readonly roleKey = signal('');
  readonly selectedPermissions = signal<string[]>([]);
  readonly formError = signal('');
  readonly formBusy = signal(false);

  readonly deleteTarget = signal<RoleGroup | null>(null);
  readonly deleteError = signal('');
  readonly deleteBusy = signal(false);

  readonly currentUserId = computed(() => this.auth.currentUser()?.userId ?? '');

  readonly roles = computed<RoleGroup[]>(() => {
    const groups = new Map<string, RoleGroup>();
    for (const row of this.roleRows()) {
      let group = groups.get(row.id);
      if (!group) {
        group = { id: row.id, roleKey: row.roleKey, permissions: [], isAdmin: ['tenant_admin', 'customer'].includes(row.roleKey) };
        groups.set(row.id, group);
      }
      if (row.permissionKey) group.permissions.push(row.permissionKey);
    }
    return Array.from(groups.values()).sort((a, b) => a.roleKey.localeCompare(b.roleKey));
  });

  readonly permissionGroups = computed<PermissionGroup[]>(() => {
    const groups = new Map<string, PermissionGroup>();
    for (const permission of this.permissions()) {
      let group = groups.get(permission.moduleKey);
      if (!group) {
        group = { moduleKey: permission.moduleKey, moduleEnabled: permission.moduleEnabled, permissions: [] };
        groups.set(permission.moduleKey, group);
      }
      group.permissions.push(permission);
    }
    return Array.from(groups.values());
  });

  readonly availablePermissionCount = computed(() =>
    this.permissions().filter(permission => permission.moduleEnabled).length);

  moduleLabel = moduleLabel;
  permissionLabel = permissionLabel;
  roleLabel = roleLabel;

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      permissions: this.api.get<PermissionRow[]>('/access/permissions'),
      roles: this.api.get<RoleRow[]>('/access/roles'),
      users: this.api.get<UserRow[]>('/users')
    }).subscribe({
      next: result => {
        this.permissions.set(result.permissions ?? []);
        this.roleRows.set(result.roles ?? []);
        this.users.set(result.users ?? []);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      }
    });
  }

  loadRoles(): void {
    this.api.get<RoleRow[]>('/access/roles').subscribe({
      next: rows => this.roleRows.set(rows ?? []),
      error: err => this.error.set(errorMessage(err))
    });
  }

  loadUsers(): void {
    this.api.get<UserRow[]>('/users').subscribe({
      next: rows => this.users.set(rows ?? []),
      error: err => this.error.set(errorMessage(err))
    });
  }

  fullName(user: UserRow): string {
    return [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';
  }

  isSelf(user: UserRow): boolean {
    return user.id === this.currentUserId();
  }

  memberCount(role: RoleGroup): number {
    return this.users().filter(user => user.roles.some(assigned => assigned.id === role.id)).length;
  }

  hasRole(user: UserRow, role: RoleGroup): boolean {
    return user.roles.some(assigned => assigned.id === role.id);
  }

  roleAssignmentDisabled(user: UserRow, role: RoleGroup): boolean {
    if (this.isSelf(user)) return true;
    if (role.isAdmin && this.hasRole(user, role)) return true;
    return this.busyKey() === `assign:${user.id}:${role.id}`;
  }

  toggleUserRole(user: UserRow, role: RoleGroup, assigned: boolean): void {
    if (this.roleAssignmentDisabled(user, role)) return;
    const key = `assign:${user.id}:${role.id}`;
    this.busyKey.set(key);
    this.error.set('');
    this.message.set('');
    this.api.send<void>('PUT', `/access/roles/${role.id}/members/${user.id}`, { assigned }).subscribe({
      next: () => {
        this.busyKey.set('');
        this.feedback.show(assigned
          ? `نقش «${roleLabel(role.roleKey)}» به کاربر «${user.username}» داده شد.`
          : `نقش «${roleLabel(role.roleKey)}» از کاربر «${user.username}» گرفته شد.`);
        this.loadUsers();
      },
      error: err => {
        this.busyKey.set('');
        this.error.set(errorMessage(err));
        this.loadUsers();
      }
    });
  }

  openCreateRole(): void {
    this.message.set('');
    this.editingRole.set(null);
    this.roleKey.set('');
    this.selectedPermissions.set([]);
    this.formError.set('');
    this.editorOpen.set(true);
  }

  openEditRole(role: RoleGroup): void {
    this.message.set('');
    this.editingRole.set(role);
    this.roleKey.set(role.roleKey);
    this.selectedPermissions.set([...role.permissions]);
    this.formError.set('');
    this.editorOpen.set(true);
  }

  closeRoleEditor(): void {
    if (this.formBusy()) return;
    this.editorOpen.set(false);
    this.editingRole.set(null);
    this.formError.set('');
  }

  hasSelectedPermission(key: string): boolean {
    return this.selectedPermissions().includes(key);
  }

  togglePermission(key: string, checked: boolean): void {
    const next = new Set(this.selectedPermissions());
    if (checked) next.add(key);
    else next.delete(key);
    this.selectedPermissions.set(Array.from(next));
  }

  submitRole(): void {
    if (this.formBusy()) return;
    const editing = this.editingRole();
    const roleKey = editing ? editing.roleKey : this.roleKey().trim();
    const available = new Set(this.permissions().filter(p => p.moduleEnabled).map(p => p.key));
    const permissionKeys = this.selectedPermissions().filter(key => available.has(key));
    if (!editing && !ROLE_KEY_PATTERN.test(roleKey)) {
      this.formError.set('کلید نقش باید با حرف کوچک لاتین شروع شود و فقط حروف کوچک، عدد، خط تیره و زیرخط داشته باشد.');
      return;
    }
    if (!editing && ['tenant_admin','customer'].includes(roleKey)) {
      this.formError.set('کلید این نقش رزرو شده است.');
      return;
    }
    this.formBusy.set(true);
    this.formError.set('');
    const request: Observable<unknown> = editing
      ? this.api.send<void>('PUT', `/access/roles/${editing.id}/permissions`, { roleKey, permissionKeys })
      : this.api.send<{ id: string }>('POST', '/access/roles', { roleKey, permissionKeys });
    request.subscribe({
      next: () => {
        this.formBusy.set(false);
        this.editorOpen.set(false);
        this.editingRole.set(null);
        this.feedback.show(editing
          ? `دسترسی‌های نقش «${roleLabel(roleKey)}» ذخیره شد.`
          : `نقش «${roleLabel(roleKey)}» ایجاد شد.`);
        this.loadRoles();
      },
      error: (err: unknown) => {
        this.formBusy.set(false);
        this.feedback.show(errorMessage(err), true);
      }
    });
  }

  openDeleteRole(role: RoleGroup): void {
    if (role.isAdmin) return;
    this.message.set('');
    this.deleteError.set('');
    this.deleteTarget.set(role);
  }

  closeDeleteRole(): void {
    if (this.deleteBusy()) return;
    this.deleteTarget.set(null);
    this.deleteError.set('');
  }

  confirmDeleteRole(): void {
    const role = this.deleteTarget();
    if (!role || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set('');
    this.api.send<void>('DELETE', `/access/roles/${role.id}`).subscribe({
      next: () => {
        this.deleteBusy.set(false);
        this.deleteTarget.set(null);
        this.feedback.show(`نقش «${roleLabel(role.roleKey)}» حذف شد.`);
        this.loadRoles();
      },
      error: err => {
        this.deleteBusy.set(false);
        this.feedback.show(errorMessage(err), true);
      }
    });
  }
}
