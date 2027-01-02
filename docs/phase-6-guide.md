# Phase 6 guide: community board

## Settings in .env.local
Optional Discord button on the Community page. In Discord: your server >
Invite People > Edit invite link > Expire after: Never. Then add:

    NEXT_PUBLIC_DISCORD_INVITE=https://discord.gg/yourcode

Restart `npm run dev` after editing `.env.local`.

## Try the community page
| Do this | Expected |
|---|---|
| Open /community logged out | List visible, no form |
| Log in, submit a request | It appears as "Planned" |
| Tap the arrow | Count 1; tap again, 0 |
| As admin, change the status | Stays after refresh |
| As admin, Delete | Request is removed |

## Limit to know
- Requests are public. Each user can post 5 a day. Delete spam as admin.
