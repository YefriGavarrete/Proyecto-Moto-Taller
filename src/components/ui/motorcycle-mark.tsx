import type { SVGProps } from 'react'
import { Motorbike } from 'lucide-react'

export function MotorcycleMark(props: SVGProps<SVGSVGElement>) {
  return <Motorbike size={28} strokeWidth={1.7} aria-hidden="true" {...props} />
}
