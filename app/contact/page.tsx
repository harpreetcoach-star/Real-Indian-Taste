import { ContactDetails } from '@/components/restaurant/information'
import { pageMetadata } from '@/lib/site-metadata'
export const metadata = pageMetadata('Contact & Opening Hours', 'Find Real Indian Taste at 44 Avalon Drive, Hamilton. See opening hours, get directions or call to order.', '/contact')
export default function ContactPage() { return <ContactDetails standalone /> }

