/**
 * Logo BagiRasa. File PNG-nya persegi 500×500 dengan banyak ruang kosong
 * di atas & bawah; komponen ini memotongnya ke area ilustrasi + wordmark.
 */
export function BrandLogo({ width = 132, className = "" }: { width?: number; className?: string }) {
  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ width, height: Math.round(width * 0.43) }}
    >
      <img
        src="/BagiRasa_logo.png"
        alt="BagiRasa"
        width={width}
        height={width}
        className="absolute left-0 max-w-none"
        style={{ width, height: width, top: -Math.round(width * 0.3) }}
      />
    </span>
  )
}
