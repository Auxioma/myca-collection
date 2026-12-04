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
 * Query.mycaPartnerOrders (M19, orders.phtml) : commandes de la boutique (tous ses utilisateurs), filtres par statut,
 * période et recherche, détail de la commande choisie. Seules les commandes du partenaire sont lues (PartnerData).
 */
class Orders implements ResolverInterface
{
    private const FILTERS = [
        'toutes' => ['layers', 'Toutes'],
        'preparation' => ['box', 'En préparation'],
        'expediees' => ['truck', 'En transit'],
        'livrees' => ['check-circle', 'Livrées'],
        'annulees' => ['refresh', 'Annulées'],
    ];

    private const PERIODS = ['30' => '30 derniers jours', '90' => '3 derniers mois', '365' => '12 derniers mois', 'tout' => 'Toute la période'];

    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Presenter $presenter
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        $p = $this->presenter;
        $progress = $p->progress();
        $orders = $p->space()->getOrders();

        $labelsByFilter = [
            'preparation' => [(string) __('En préparation'), (string) __('En attente')],
            'expediees' => [(string) __('Expédiée')],
            'livrees' => [(string) __('Livrée')],
            'annulees' => [(string) __('Annulée'), (string) __('Remboursée')],
        ];
        $matchesStatus = static fn (Order $order, string $filter): bool => match ($filter) {
            'toutes' => true,
            'en-cours' => $progress->isInProgress($order),
            default => in_array($progress->getStatus($order)['label'], $labelsByFilter[$filter] ?? [], true),
        };

        $status = (string) ($args['status'] ?? 'toutes');
        $status = isset(self::FILTERS[$status]) || $status === 'en-cours' ? $status : 'toutes';
        $period = (string) ($args['period'] ?? 'tout');
        $period = isset(self::PERIODS[$period]) ? $period : 'tout';
        $query = trim((string) ($args['search'] ?? ''));
        $since = $period === 'tout' ? 0 : strtotime('-' . (int) $period . ' days');

        $matchesSearch = static function (Order $order) use ($query, $p): bool {
            $haystack = [(string) $order->getIncrementId(), (string) ($order->getShippingAddress()?->getName() ?? '')];
            foreach ($order->getAllVisibleItems() as $item) {
                $haystack[] = (string) $item->getName();
                $haystack[] = (string) $item->getSku();
            }

            return $p->matches($query, $haystack);
        };
        $inScope = array_values(array_filter(
            $orders,
            static fn (Order $order) => strtotime((string) $order->getCreatedAt()) >= $since && $matchesSearch($order)
        ));
        $visible = array_values(array_filter($inScope, static fn (Order $order) => $matchesStatus($order, $status)));

        $selected = $visible[0] ?? null;
        foreach ($visible as $order) {
            if ((int) $order->getId() === (int) ($args['selected'] ?? 0)) {
                $selected = $order;
            }
        }

        $count = static fn (array $list, string $filter) => count(array_filter($list, static fn (Order $order) => $matchesStatus($order, $filter)));
        $filters = [];
        foreach (self::FILTERS as $code => [$icon, $label]) {
            $filters[] = $p->filter($code, $icon, (string) __($label), $count($inScope, $code));
        }
        $periods = [];
        foreach (self::PERIODS as $code => $label) {
            $periods[] = ['code' => (string) $code, 'label' => (string) __($label)];
        }

        return [
            'status' => $status,
            'period' => $period,
            'search' => $query,
            'kpis' => [
                $p->kpi('cart', (string) __('Total commandes'), (string) count($orders)),
                $p->kpi('box', (string) __('En préparation'), (string) $count($orders, 'preparation')),
                $p->kpi('truck', (string) __('En transit'), (string) $count($orders, 'expediees')),
                $p->kpi('check-circle', (string) __('Livrées'), (string) $count($orders, 'livrees')),
            ],
            'filters' => $filters,
            'periods' => $periods,
            'orders' => array_map([$p, 'orderRow'], $visible),
            'selected' => $selected ? $this->detail($selected) : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function detail(Order $order): array
    {
        $p = $this->presenter;
        $space = $p->space();
        $items = $order->getAllVisibleItems();
        $first = reset($items) ?: null;
        $amountExclTax = $space->getAmountExclTax($order);
        $declared = $p->sales()->getDeclaredAmount($order);
        $address = $order->getShippingAddress();

        $totals = [$p->line((string) __('Sous-total HT'), $p->price((float) $order->getSubtotal()))];
        if ((float) $order->getDiscountAmount() !== 0.0) {
            $totals[] = $p->line((string) __('Remise partenaire'), $p->price((float) $order->getDiscountAmount()), ['tone' => 'success']);
        }
        $totals[] = $p->line((string) __('Livraison HT'), $p->price((float) $order->getShippingAmount()));
        $totals[] = $p->line((string) __('Total HT'), $p->price($amountExclTax));
        $totals[] = $p->line((string) __('TVA'), $p->price((float) $order->getTaxAmount()));
        $totals[] = $p->line((string) __('Total TTC'), $p->price((float) $order->getGrandTotal()), ['emphasis' => true]);
        if ($declared !== null) {
            $margin = $declared - $amountExclTax;
            $totals[] = $p->line((string) __('Prix de vente déclaré HT'), $p->price($declared), ['separated' => true]);
            $totals[] = $p->line((string) __('Marge estimée'), $p->price($margin), ['tone' => $margin >= 0 ? 'success' : 'danger']);
        }

        return [
            'id' => (int) $order->getId(),
            'number' => (string) $order->getIncrementId(),
            'image_url' => $first ? $this->presenter->image($first->getProduct()) : null,
            'items' => array_map(static fn ($item) => [
                'name' => (string) $item->getName(),
                'sku' => (string) __('Réf. %1', $item->getSku()),
                'qty' => (string) (float) $item->getQtyOrdered(),
                'price' => null,
                'row_total' => null,
            ], $items),
            'delivery' => $address
                ? $address->getName() . ', ' . implode(' ', (array) $address->getStreet()) . ', ' . $address->getPostcode() . ' ' . $address->getCity()
                : null,
            'totals' => $totals,
            'steps' => $p->steps($order),
            'invoice_id' => $p->firstInvoiceId($order),
            'can_request_return' => (bool) $order->hasShipments(),
        ];
    }
}
