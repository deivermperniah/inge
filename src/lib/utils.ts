import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function trayectoTitle(name: string) {
  return name.toLowerCase().startsWith("trayecto") ? name : `Trayecto ${name}`
}
