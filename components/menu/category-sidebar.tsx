import type { MouseEvent, Ref } from 'react'
import Image from 'next/image'
import { menuCategories } from '@/lib/menu-categories'

type SidebarProps = {
  categories: typeof menuCategories
  active?: string
  navigationRef: Ref<HTMLElement>
  categoryHref: (id: string) => string
  onCategoryClick: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
}

export function CategorySidebar({ categories, active, navigationRef, categoryHref, onCategoryClick }: SidebarProps) {
  return <aside className="menu-sidebar" aria-label="Explore menu">
    {categories.length > 0 && <p className="menu-sidebar-title">Explore menu</p>}
    <nav className="sidebar-categories" ref={navigationRef} aria-label="Desktop menu categories">
      {categories.map(({ id, name, image }) => <a key={id} href={categoryHref(id)} aria-current={active === id ? 'location' : undefined}
        onClick={event => onCategoryClick(event, id)}>
        <Image src={image} alt="" width={96} height={96} />
        <span>{name}</span>
      </a>)}
    </nav>
  </aside>
}
