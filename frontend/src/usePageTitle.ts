import { useEffect } from 'react'

export function usePageTitle(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Oftalmos Paraćin`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
