import Image from 'next/image'

export default function BrandLogo({
  size = 120
}: {
  size?: number
}) {
  return (
    <Image
      src="/logo-du-mini.webp"
      alt="Barbearia Du Mini"
      width={size}
      height={size}
      className="rounded-full object-contain bg-white"
      priority
    />
  )
}
