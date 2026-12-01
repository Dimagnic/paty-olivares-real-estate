Get-Clipboard | Set-Content supabase\migrations\0004_grants.sql -Encoding UTF8
git add supabase\migrations\0004_grants.sql
git commit -m "Permisos de tablas para anon y authenticated"
git push
