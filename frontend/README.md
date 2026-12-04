# Front MYCA (Next.js, headless Magento)

Vitrine publique MYCA en Next.js 16 (App Router, Cache Components). Magento reste le back-office
(catalogue, commandes, clients, contenus) et la source des données, via son API GraphQL.

## Lancer en local

```sh
docker compose up -d          # depuis la racine du dépôt : Magento + front
open http://localhost:3000    # front Next.js
open http://localhost:8088/admin_5m8jlph   # back-office Magento
```

Le service `front` (node:22-slim) installe les dépendances puis lance `next dev` sur le port 3000.

## Variables d'environnement

| Variable | Rôle | Défaut |
|---|---|---|
| `MAGENTO_INTERNAL_URL` | Magento vu depuis le serveur Next (réseau Docker) | `http://localhost:8088` |
| `MAGENTO_PUBLIC_URL` | URL de base configurée dans Magento, réécrite en chemins relatifs | `http://localhost:8088` |
| `MAGENTO_CUSTOMER_TOKEN_HOURS` | Durée du cookie de session, alignée sur `oauth/access_token_lifetime/customer` | `1` |

Le navigateur ne parle jamais directement à Magento : les médias passent par la réécriture
`/media/*` (next.config.ts), l'autocomplétion par `/api/search`, le panier par des Server Actions.

## Organisation

- `src/lib/magento.ts` : client GraphQL (serveur uniquement).
- `src/lib/catalog.ts` : requêtes catalogue/CMS mises en cache (`"use cache"` + `cacheLife`).
- `src/lib/cart.ts`, `src/app/actions/` : panier (cookie `myca_cart`), newsletter, compte.
- `src/lib/auth.ts` : session client. Le jeton Magento (`generateCustomerToken`) est dans le cookie
  httpOnly `myca_token` ; `customerGql()` fait les requêtes au nom du client et renvoie vers
  `/customer/account/session-expired` si le jeton a expiré. À la connexion, le panier invité est fusionné
  (`mergeCarts`) dans le panier client.
- `src/proxy.ts` : renvoie vers la connexion les pages du compte demandées sans session, et vers le compte
  les pages de connexion demandées avec une session.
- `src/app/customer/account/{login,create,forgotpassword,createPassword,logoutSuccess}` : pages publiques.
- `src/app/(account)/` : espace client (menu latéral + bandeau) : tableau de bord, commandes et détail,
  favoris, avis, profil (identité, e-mail, mot de passe), adresses, newsletter. Mêmes URL que Magento.
- `src/app/[...slug]/page.tsx` : résout toute URL Magento (`polos.html`, `produit.html`, `livraison`)
  avec la requête `route(url)`, puis affiche la catégorie, le produit ou la page CMS.
- `src/components/` : en-tête, méga-menu, menu mobile, barre de navigation basse, pied de page,
  cartes produit, filtres, fiche produit.
- Jetons de design : `src/app/globals.css`, copiés du thème Hyvä (`app/design/frontend/Myca/default/web/tailwind/myca/tokens.css`).

## Côté Magento

Le module `Myca_Catalog` expose pour ce front (`etc/schema.graphqls`) :
- les champs MYCA des catégories (`myca_tagline`, `myca_hero_*`, `myca_card_label`, `myca_in_collections`) ;
- `mycaProductSelection(type: BEST_SELLERS | NEW)` pour les sélections de l'accueil.

## Avancement de la migration

1. **Socle** (fait) : en-tête, méga-menu, menu mobile, recherche avec autocomplétion, accueil
   (carrousel), catégories avec filtres et tri, fiche produit avec ajout au panier, recherche, pied de page.
2. Compte client natif (fait : connexion, création, mot de passe oublié, tableau de bord, commandes,
   favoris, avis, profil, adresses, newsletter). Reste : panier, checkout Stripe.
   L'e-mail « mot de passe oublié » de Magento doit pointer vers `/customer/account/createPassword` du front.
3. Espaces MYCA en Next.js, avec des résolveurs GraphQL dans les modules : passeports, fidélité, retours,
   devis (client) et espace partenaire B2B (commandes, factures, marges, commande dropship, retours, devis).
4. Pages de service en composants natifs. D'ici là, les pages CMS sont rendues avec leur HTML Page Builder brut.
