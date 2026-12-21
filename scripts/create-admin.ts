/**
 * Creates (or resets the password of) an admin user from the command line.
 * Usually you don't need this — visiting /admin on a fresh site asks you to
 * create the first user. Useful if you're locked out.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' pnpm create:admin
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password || password.length < 12) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).')
    process.exit(1)
  }
  const payload = await getPayload({ config })
  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (existing.docs[0]) {
    await payload.update({ collection: 'users', id: existing.docs[0].id, data: { password } })
    console.log(`Password updated for ${email}`)
  } else {
    await payload.create({ collection: 'users', data: { email, password } })
    console.log(`Admin created: ${email}`)
  }
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
