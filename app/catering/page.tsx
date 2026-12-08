import { Catering } from '@/components/restaurant/information'
import { pageMetadata } from '@/lib/site-metadata'
export const metadata = pageMetadata('Indian Catering in Hamilton', 'Indian catering for weddings, private celebrations and business functions in Hamilton.', '/catering')
export default function CateringPage() { return <Catering standalone /> }

