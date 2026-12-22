# Empezar acá — Pase (gym-os) en tu compu

Esta carpeta es el repo de Gym OS completo (con su historia de git y conectado
a GitHub). Se trabaja con Claude Code abierto en esta carpeta.

## 1. Una sola vez: lo que tiene que estar instalado

Abrí **PowerShell** (tecla Windows → "PowerShell").

| Qué | Cómo se fija | Si falta |
|---|---|---|
| Node 22 o más | `node -v` | https://nodejs.org (la versión LTS) |
| Git | `git --version` | https://git-scm.com/downloads/win |
| Claude Code | `claude --version` | `irm https://claude.ai/install.ps1 \| iex` |

## 2. Una sola vez: preparar la carpeta

Dentro de esta carpeta (`proyectos\gym-os`), en PowerShell:

```powershell
cd $HOME\proyectos\gym-os
npm install
npx vercel link          # elegí el proyecto gym-os
npx vercel env pull .env.local
```

`vercel env pull` trae las variables de Vercel a `.env.local` sin pegar ninguna
clave en ningún chat. Ese archivo no se sube a GitHub.

Después abrí `.env.local` y cambiá estas dos líneas para que la compu sea "la
plataforma":

```
NEXT_PUBLIC_DOMINIO_BASE=localhost
NEXT_PUBLIC_DOMINIO_PLATAFORMA=localhost
```

⚠️ Con esto, la app de tu compu usa **la base de producción** (la del cliente).
Para probar, usá siempre el gimnasio demo.

## 3. Cada vez que trabajás

```powershell
cd $HOME\proyectos\gym-os
git pull
claude
```

Claude Code lee solo el `CLAUDE.md` y `docs/` (reglas, schema, hoja de ruta).
Le hablás normal: "vamos con el panel de socios", "esto quiero que sea así".

Para ver la app mientras trabajan: lo normal es el stack local con sesión real
(base local + Supabase simulado + app con el gimnasio demo), que se levanta con
`scripts/local/levantar.sh` (ver "Cómo se prueba" en `CLAUDE.md`). El demo vive
en `http://demo.localhost:<puerto>` y los usuarios de prueba están en
`scripts/datos/usuarios-demo.mjs` (contraseña `demo-gymos`). `npm run dev` solo
sirve si `.env.local` apunta a una base de pruebas, nunca a la del cliente.

## 4. Cómo se publica

1. Se trabaja en una rama del día (`dia/<fecha>`), nunca en `main`.
2. Claude Code hace commit y push de esa rama.
3. Si hay migraciones nuevas: GitHub → Actions → **Base de datos** → esa rama
   → `prevuelo`, después `aplicar`.
4. Recién después: el PR de esa rama → **Merge**. Vercel publica solo.

## Links

- App: https://pasegym.com
- Super admin: https://pasegym.com/admin
- GitHub: https://github.com/adminbrickstudios-dot/gym-os
- Actions (base de datos): https://github.com/adminbrickstudios-dot/gym-os/actions/workflows/base-de-datos.yml
