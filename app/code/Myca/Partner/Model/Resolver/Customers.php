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
 * Query.mycaPartnerCustomers (M24, customers.phtml) : clients finaux livrés en dropshipping
 * (Myca\Dropship\ViewModel\PartnerSales::getEndCustomers), segments, recherche, fiche du client choisi.
 * Identifiant opaque : l'e-mail du client final n'apparaît jamais dans une URL.
 */
class Customers implements ResolverInterface
{
    private const FILTERS = [
        'tous' => ['users', 'Tous les clients'],
        'fideles' => ['award', 'Clients fidèles'],
        'nouveaux' => ['user-plus', 'Nouveaux'],
        'inactifs' => ['clock', 'Inactifs'],
    ];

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

        $customers = $p->sales()->getEndCustomers();
        $isLoyal = static fn (array $customer) => count($customer['orders']) >= 2;
        $isActive = static fn (array $customer) => strtotime($customer['last']) >= strtotime('-90 days');
        $isNew = static function (array $customer): bool {
            $first = end($customer['orders']);

            return $first && strtotime((string) $first->getCreatedAt()) >= strtotime('-30 days');
        };
        $segment = (string) ($args['segment'] ?? 'tous');
        $segment = isset(self::FILTERS[$segment]) ? $segment : 'tous';
        $query = trim((string) ($args['search'] ?? ''));
        $matches = static function (array $customer, string $filter) use ($isLoyal, $isNew, $isActive, $query, $p): bool {
            $inSegment = match ($filter) {
                'fideles' => $isLoyal($customer),
                'nouveaux' => $isNew($customer),
                'inactifs' => !$isActive($customer),
                default => true,
            };

            return $inSegment && $p->matches($query, [$customer['name'], $customer['email'], $customer['city']]);
        };
        $visible = array_values(array_filter($customers, static fn (array $customer) => $matches($customer, $segment)));
        $selected = $visible[0] ?? null;
        foreach ($visible as $customer) {
            if ($customer['id'] === (string) ($args['selected'] ?? '')) {
                $selected = $customer;
            }
        }

        $declared = array_filter(array_column($customers, 'sales'), static fn ($v) => $v !== null);
        $declaredOrders = array_sum(array_map(static fn (array $c) => $c['sales'] === null ? 0 : count($c['orders']), $customers));
        $filters = [];
        foreach (self::FILTERS as $code => [$icon, $label]) {
            $filters[] = $p->filter($code, $icon, (string) __($label), count(array_filter($customers, static fn (array $c) => $matches($c, $code))));
        }
        $badge = static fn (array $c) => match (true) {
            $isLoyal($c) => ['label' => (string) __('Fidèle'), 'tone' => 'premium'],
            $isActive($c) => ['label' => (string) __('Actif'), 'tone' => 'success'],
            default => ['label' => (string) __('Inactif'), 'tone' => 'neutral'],
        };

        $result = [
            'segment' => $segment,
            'search' => $query,
            'kpis' => [
                $p->kpi('users', (string) __('Clients total'), (string) count($customers)),
                $p->kpi('award', (string) __('Clients fidèles'), (string) count(array_filter($customers, $isLoyal)), (string) __('2 commandes ou plus')),
                $p->kpi('cart', (string) __('Clients actifs'), (string) count(array_filter($customers, $isActive)), (string) __('90 derniers jours')),
                $p->kpi('euro', (string) __('Panier moyen'), $declaredOrders ? $p->price(array_sum($declared) / $declaredOrders) : '—', (string) __('prix de vente déclarés')),
            ],
            'filters' => $filters,
            'customers' => array_map(static fn (array $c) => [
                'id' => $c['id'],
                'name' => $c['name'],
                'initials' => $space->initials($c['name']),
                'email' => $c['email'],
                'location' => $c['city'] . ' (' . $c['country'] . ')',
                'orders_label' => (string) __('%1 cde(s)', count($c['orders'])),
                'sales' => $p->price($c['sales']),
                'last_order' => $p->date($c['last']),
                'status' => $badge($c),
            ], $visible),
            'selected' => null,
        ];

        if ($selected) {
            $count = count($selected['orders']);
            $result['selected'] = [
                'id' => $selected['id'],
                'name' => $selected['name'],
                'initials' => $space->initials($selected['name']),
                'email' => $selected['email'],
                'phone' => $selected['phone'] !== '' ? $selected['phone'] : null,
                'location' => $selected['city'] . ' – ' . $selected['country'],
                'loyal' => $isLoyal($selected),
                'order_count' => $count,
                'orders' => array_map(static fn (Order $order) => [
                    'id' => (int) $order->getId(),
                    'number' => (string) $order->getIncrementId(),
                    'date' => $p->date((string) $order->getCreatedAt(), \IntlDateFormatter::SHORT),
                    'status' => $p->status($order),
                ], array_slice($selected['orders'], 0, 5)),
                'stats' => [
                    $p->line((string) __('Commandes'), (string) $count, ['icon' => 'cart']),
                    $p->line((string) __('Chiffre d’affaires déclaré'), $p->price($selected['sales']), ['icon' => 'euro']),
                    $p->line((string) __('Panier moyen'), $selected['sales'] === null ? '—' : $p->price($selected['sales'] / $count), ['icon' => 'trend']),
                ],
            ];
        }

        return $result;
    }
}
