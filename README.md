# SaaS RH - Projet

Scaffold initial React + TypeScript (Vite) Mobile-First avec Tailwind CSS.

Commandes:

```bash
npm install
cp .env.example .env
# remplir .env avec vos valeurs Supabase, Stripe et SendGrid
npm run dev
```

Prochaines étapes recommandées:
- Ajouter les variables Supabase et Stripe dans `.env`.
- Déployer les fonctions Supabase dans `supabase/functions`.
- Tester `supabase/init_db.sql` depuis le Supabase SQL Editor.
- Ouvrir `http://localhost:5173/` pour accéder à la landing page.
- Lancer `/onboarding` pour démarrer le flux patron.
- Lancer `/invite/<token>` pour tester l’acceptation d’invitation.

Déploiement automatique des fonctions
- Un script d'automatisation est fourni : `scripts/deploy_supabase_functions.sh`.
- Exemple d'usage :

```bash
# exporter la référence du projet Supabase (obligatoire)
export SUPABASE_PROJECT_REF=your-project-ref

# (optionnel) copier .env.example -> .env et compléter les valeurs
cp .env.example .env

# lancer le déploiement et la configuration des secrets
bash scripts/deploy_supabase_functions.sh
```

Le script :
- déploie `create-onboarding`, `create-invitation`, `accept-invite` depuis `supabase/functions`;
- lit les secrets (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `SENDGRID_API_KEY`, `APP_URL`, `SENDGRID_FROM_EMAIL`) depuis `.env` et les configure via `supabase secrets set`.

Notes de sécurité :
- Ne commitez jamais vos clés secrètes dans le dépôt.
- Assurez-vous que `SUPABASE_SERVICE_ROLE_KEY` est uniquement utilisé pour les fonctions côté serveur et stocké dans les secrets Supabase.
