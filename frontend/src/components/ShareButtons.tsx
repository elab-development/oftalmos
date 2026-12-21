import { useState } from 'react'

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  const url = encodeURIComponent(window.location.href)
  const text = encodeURIComponent(`${title} ${window.location.href}`)

  const links = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { name: 'WhatsApp', href: `https://wa.me/?text=${text}` },
    { name: 'Viber', href: `viber://forward?text=${text}` },
  ]

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
  }

  const buttonClass =
    'rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-800'

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-slate-600">Podeli:</span>
      {links.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
        >
          {link.name}
        </a>
      ))}
      <button type="button" onClick={copyLink} className={buttonClass}>
        {copied ? 'Link je kopiran' : 'Kopiraj link'}
      </button>
    </div>
  )
}
