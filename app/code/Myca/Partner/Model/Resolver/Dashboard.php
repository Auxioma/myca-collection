<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Sales\Model\Order;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\GraphQl\Presenter;

/**
 * Query.mycaPartnerDashboard (M16, dashboard.phtml) : indicateurs, 3 dernières commandes, performances sur 30 jours
 * (Myca\Dropship\ViewModel\PartnerSales) et top produits. Ventes et marges : « — » tant que la boutique n'a pas
 * déclaré ses prix de vente.
 */
class Dashboard implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Presenter $presenter
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        $p = $this->presenter;
        $space = $p->space();
        $progress = $p->progress();

        $orders = $space->getOrders();
        $inProgress = count(array_filter($orders, static fn (Order $order) => $progress->isInProgress($order)));
        $shipped = count(array_filter(
            $orders,
            static fn (Order $order) => $progress->getStatus($order)['label'] === (string) __('Expédiée')
        ));
        $month = $p->sales()->getMonth();
        $performance = $p->sales()->getPerformance(30);

        $top = [];
        foreach ($space->getTopProducts(3) as $index => $product) {
            $top[] = [
                'rank' => $index + 1,
                'name' => $product['name'],
                'image_url' => $p->image($product['product_id']),
                'orders_label' => (string) __('%1 commande(s)', $product['orders']),
            ];
        }

        return [
            'kpis' => [
                $p->kpi('cart', (string) __('Commandes en cours'), (string) $inProgress, (string) __('à traiter'), '/partenaire/commandes?statut=en-cours'),
                $p->kpi('truck', (string) __('Expéditions'), (string) $shipped, (string) __('en transit'), '/partenaire/livraisons'),
                $p->kpi(
                    'chart',
                    (string) __('Ventes du mois'),
                    $p->price($month['current']['sales']),
                    $month['current']['sales'] === null ? (string) __('aucune vente déclarée') : (string) __('déclarées par la boutique'),
                    null,
                    $month['variation']['sales']
                ),
                $p->kpi('coins', (string) __('Marge estimée'), $p->price($month['current']['margin']), (string) __('après prix MYCA et frais'), null, $month['variation']['margin']),
            ],
            'last_orders' => array_map([$p, 'orderRow'], array_slice($orders, 0, 3)),
            'performance' => [
                $p->line((string) __('Commandes'), (string) $performance['current']['orders'], ['icon' => 'cart', 'variation' => $performance['variation']['orders']]),
                $p->line((string) __('Chiffre d’affaires (vente boutique)'), $p->price($performance['current']['sales']), ['icon' => 'euro', 'variation' => $performance['variation']['sales']]),
                $p->line((string) __('Achats MYCA (tarif partenaire)'), $p->price($performance['current']['purchases']), ['icon' => 'coins']),
                $p->line((string) __('Marge brute estimée'), $p->price($performance['current']['margin']), ['icon' => 'trend', 'variation' => $performance['variation']['margin']]),
            ],
            'top_products' => $top,
        ];
    }
}
