import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MenuPage } from '@/components/menu'
import { Account, Admin } from '@/components/dashboard'
import { Checkout } from '@/components/ordering'
import { About, Contact } from '@/components/info'

const pages = {
  menu: { component: MenuPage, title: 'Pickup menu', description: 'Explore biriyani, street food and tandoor favourites at Real Indian Taste in Nawton.' },
  about: { component: About, title: 'About the kitchen', description: 'Meet Real Indian Taste, an Indian kitchen on Avalon Drive in Nawton, Hamilton.' },
  contact: { component: Contact, title: 'Visit & contact', description: 'Find the address, opening hours and contact details for Real Indian Taste in Hamilton.' },
  checkout: { component: Checkout, title: 'Pickup checkout demo', description: 'Try a simulated guest pickup at Real Indian Taste.' },
  account: { component: Account, title: 'Customer demo', description: 'Preview pickup tracking, favourites and loyalty at Real Indian Taste.' },
  admin: { component: Admin, title: 'Restaurant management demo', description: 'Manage menu, live orders and opening hours in the Real Indian Taste demo workspace.' },
}
type Params = { params: Promise<{ section: string }> }

export function generateStaticParams() {
  return Object.keys(pages).map(section => ({ section }))
}

function getPage(section: string) {
  if (!Object.hasOwn(pages, section)) notFound()
  return pages[section as keyof typeof pages]
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { section } = await params
  const { title, description } = getPage(section)
  return { title, description }
}

export default async function Page({ params }: Params) {
  const { section } = await params
  const { component: Component } = getPage(section)
  return <Component />
}

