# Gol Dillera Matchday

Aplicación privada para partidos, convocados, planillaje e historial de Gol Dillera, Pumas y Leones.

## Puesta en marcha

1. Crea un proyecto en Supabase y ejecuta `supabase/schema.sql` en **SQL Editor**.
2. En **Authentication > URL Configuration**, agrega `http://localhost:3000/auth/callback` y luego `https://TU-PROYECTO.vercel.app/auth/callback`.
3. Copia `.env.example` como `.env.local` y completa los dos valores públicos de Supabase.
4. Ejecuta `npm install` y `npm run dev`.
5. Ingresa por primera vez con el correo administrador. En Supabase > Table Editor > `profiles`, cambia su rol a `admin`.
6. En Vercel agrega las mismas variables de entorno y despliega desde la rama `main`.

## Seguridad

- No uses ni publiques la clave `service_role` de Supabase.
- El correo de acceso se envía mediante Supabase Auth; no se necesita Apps Script ni un secreto en el navegador.
- Las políticas RLS impiden que un usuario sin rol de staff modifique información deportiva.

## Modelo deportivo

- `championship_rosters` contiene la nómina del campeonato.
- `match_lineups` contiene la formación del partido y permite marcar la formación del segundo tiempo.
- `match_events` registra goles, tarjetas y cambios.
