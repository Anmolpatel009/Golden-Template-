<!-- ADMIN_WORKSPACE_HOME_V1 -->

# Global Admin Homepage & Sidebar V1

## Scope
- Adds a shared authenticated layout to `/admin/*`.
- Adds a new admin overview homepage at `/admin`.
- Provides persistent desktop navigation and a collapsible mobile navigation drawer.
- Lists current modules: Products, Categories, Catalog Upload, and Inventory only when the Inventory route is installed.
- Shows Order Management and Customer Management as planned modules without linking to non-existent routes.

## Authentication
The layout calls the existing `getAdminUser()` helper and redirects unauthenticated/non-admin users to `/login?next=%2Fadmin`. Existing route-level checks remain untouched.

## Files
- `app/admin/layout.tsx`
- `app/admin/page.tsx`
- `components/admin/admin-shell.tsx`

## Database
No SQL migration or database changes are required.

## Installation
Run `Install-GlobalAdmin-WorkspaceHome-V1.ps1` with the project root. Existing `app/admin/page.tsx` and `app/admin/layout.tsx` are backed up before replacement. Login, environment files, Supabase schema, and existing module source are not changed.
