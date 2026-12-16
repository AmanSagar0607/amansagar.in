# Homepage activity

Open Admin → Settings → Profile to set location, IANA time zone, featured project, Pixel Aman reactions and music visibility. Save changes before leaving the page.

**Pinned pick** works without an API account. Paste an open.spotify.com track, album or playlist URL and a descriptive title. **Hidden** disables public polling.

## Live listening

1. Check [Spotify access eligibility](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) for your site. Personal access requires Premium and is for personal, non-commercial use. Check sponsorships before publishing.
2. Apply [the connection migration](../supabase/migrations/20261216000100_spotify_connection.sql) to the same Supabase database as the CMS. Only the server service role should have table access.
3. In the [Spotify dashboard](https://developer.spotify.com/dashboard), create a Web API app. Register the exact callback `https://www.amansagar.in/api/admin/spotify` for production. For local testing use `http://127.0.0.1:3000/api/admin/spotify` and log into admin on that origin.
4. Configure server-only environment variables `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REDIRECT_URI` (exact callback), and `SPOTIFY_ENCRYPTION_KEY` (generate once with `openssl rand -base64 32`). Redeploy. Rotating the key requires reconnecting.
5. In Profile, choose Connect Spotify, authorize the read-only currently playing scope, then select Public live track and save. Test with a song playing. The homepage polls every 30 seconds while visible. Ads, episodes, paused tracks and unavailable playback are hidden.
6. Choose Hidden and save to pause publication. Disconnect deletes local credentials. To revoke the grant at Spotify, remove the app in [your account](https://www.spotify.com/account/apps/). Reconnect after token expiry (six months).

Never put Spotify secrets in CMS fields, public environment variables, logs or commits. Live track metadata is public and can be copied by visitors.
