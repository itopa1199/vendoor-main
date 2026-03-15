import { redirect } from 'next/navigation'

export default function VendorRootPage() {
  // Client-side redirect handled in register page based on auth state
  redirect('/vendor/register')
}
