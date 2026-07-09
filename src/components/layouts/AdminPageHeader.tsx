import { NavLink, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

interface BreadcrumbItem {
  label: string
  to?: string
}

interface NavItem {
  label: string
  to: string
}

interface AdminPageHeaderProps {
  title: string
  subtitle?: string
  breadcrumb?: BreadcrumbItem[]
  navItems?: NavItem[]
  extra?: ReactNode
  actions?: ReactNode
}

export default function AdminPageHeader({ title, subtitle, breadcrumb, navItems, extra, actions }: AdminPageHeaderProps) {
  const location = useLocation()

  return (
    <header className="border-b border-outline-variant/60 bg-surface-container-lowest">
      <div className="mx-auto max-w-[1440px] px-md py-lg">
        {breadcrumb?.length ? (
          <nav className="mb-md flex flex-wrap items-center gap-xs text-sm text-on-surface-variant" aria-label="Breadcrumb">
            {breadcrumb.map((item, index) => (
              <span key={item.label} className="inline-flex items-center gap-xs">
                {item.to ? (
                  <NavLink to={item.to} className="hover:text-primary transition-colors">{item.label}</NavLink>
                ) : (
                  <span>{item.label}</span>
                )}
                {index < breadcrumb.length - 1 ? <span className="material-symbols-outlined text-[16px]">chevron_right</span> : null}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="flex flex-col gap-md lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-md md:flex-row md:items-end md:gap-6">
            <div className="min-w-0">
              {subtitle ? <p className="text-label-md text-on-surface-variant uppercase tracking-[0.24em] mb-xs">{subtitle}</p> : null}
              <h1 className="font-headline-lg text-headline-lg text-on-surface truncate">{title}</h1>
            </div>
            {extra ? <div className="flex items-center gap-sm">{extra}</div> : null}
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-3">{actions}</div>
          ) : null}
        </div>

        {navItems?.length ? (
          <div className="mt-lg flex flex-wrap items-center gap-2 border-t border-outline-variant pt-lg">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-lg py-2 text-sm font-semibold transition ${isActive || location.pathname.startsWith(item.to)
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        ) : null}
      </div>
    </header>
  )
}
