import { z } from 'zod'

// Without this, Zod tries out eval, which the security policy blocks and browsers then report.
z.config({ jitless: true })

export { z }
