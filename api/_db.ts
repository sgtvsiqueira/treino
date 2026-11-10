import { neon } from '@neondatabase/serverless'

export const conectar = () => {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL ausente')
  return neon(url)
}
