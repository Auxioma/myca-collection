<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Sales\Model\Order;
use Magento\Sales\Model\Order\Shipment;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\GraphQl\Presenter;

/**
 * Query.mycaPartnerShipments (M20, shipments.phtml) : expéditions de la boutique, filtres, détail de l'expédition
 * choisie (par id de commande) et étapes réelles. Pas de carte ni de pourcentage d'acheminement (API transporteurs).
 */
class Shipments implements ResolverInterface
{
    private const FILTERS = ['toutes' => ['truck', 'Toutes les livraisons'], 'transit' => ['truck', 'En transit'], 'livrees' => ['check-circle', 'Livrées']];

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

        $ordersById = [];
        foreach ($space->getOrders() as $order) {
            $ordersById[(int) $order->getId()] = $order;
        }
        $rows = [];
        foreach ($space->getShipments() as $shipment) {
            $order = $ordersById[(int) $shipment->getOrderId()] ?? null;
            if ($order === null) {
                continue;
            }
            $tracks = $shipment->getAllTracks();
            $rows[] = [
                'shipment' => $shipment,
                'order' => $order,
                'track' => reset($tracks) ?: null,
                'delivered' => $progress->getStatus($order)['label'] === (string) __('Livrée'),
            ];
        }

        $status = (string) ($args['status'] ?? 'toutes');
        $status = isset(self::FILTERS[$status]) ? $status : 'toutes';
        $query = trim((string) ($args['search'] ?? ''));
        $matches = static function (array $row, string $filter) use ($query, $p): bool {
            if (($filter === 'transit' && $row['delivered']) || ($filter === 'livrees' && !$row['delivered'])) {
                return false;
            }

            return $p->matches($query, [
                (string) $row['order']->getIncrementId(),
                (string) ($row['track']?->getTrackNumber() ?? ''),
                (string) ($row['order']->getShippingAddress()?->getName() ?? ''),
                (string) ($row['order']->getShippingAddress()?->getCity() ?? ''),
            ]);
        };
        $visible = array_values(array_filter($rows, static fn (array $row) => $matches($row, $status)));
        $selected = $visible[0] ?? null;
        foreach ($visible as $row) {
            if ((int) $row['order']->getId() === (int) ($args['selected'] ?? 0)) {
                $selected = $row;
                break;
            }
        }

        $delays = array_map(
            static fn (array $row) => (strtotime((string) $row['shipment']->getCreatedAt()) - strtotime((string) $row['order']->getCreatedAt())) / 86400,
            $rows
        );
        $preparing = count(array_filter($space->getOrders(), static fn (Order $order) => in_array(
            $progress->getStatus($order)['label'],
            [(string) __('En préparation'), (string) __('En attente')],
            true
        )));
        $filters = [];
        foreach (self::FILTERS as $code => [$icon, $label]) {
            $filters[] = $p->filter($code, $icon, (string) __($label), count(array_filter($rows, static fn (array $row) => $matches($row, $code))));
        }

        return [
            'status' => $status,
            'search' => $query,
            'kpis' => [
                $p->kpi('truck', (string) __('Livraisons en cours'), (string) count(array_filter($rows, static fn ($row) => !$row['delivered']))),
                $p->kpi('check-circle', (string) __('Livrées'), (string) count(array_filter($rows, static fn ($row) => $row['delivered']))),
                $p->kpi('box', (string) __('En préparation'), (string) $preparing),
                $p->kpi(
                    'clock',
                    (string) __('Délai moyen d’expédition'),
                    $delays ? (string) __('%1 jours', number_format(array_sum($delays) / count($delays), 1, ',', ' ')) : '—',
                    (string) __('mesuré')
                ),
            ],
            'filters' => $filters,
            'shipments' => array_map(fn (array $row) => $this->row($row), $visible),
            'selected' => $selected ? $this->detail($selected) : null,
        ];
    }

    /**
     * @param array{shipment: Shipment, order: Order, track: mixed, delivered: bool} $row
     * @return array<string, mixed>
     */
    private function row(array $row): array
    {
        $address = $row['order']->getShippingAddress();

        return [
            'id' => (int) $row['shipment']->getId(),
            'order_id' => (int) $row['order']->getId(),
            'number' => (string) $row['order']->getIncrementId(),
            'track_number' => (string) ($row['track']?->getTrackNumber() ?? '—'),
            'carrier' => (string) ($row['track']?->getTitle() ?? __('Non communiqué')),
            'destination' => $address ? $address->getCity() . ' (' . $address->getCountryId() . ')' : '—',
            'date' => $this->presenter->date((string) $row['shipment']->getCreatedAt()),
            'status' => $row['delivered']
                ? ['label' => (string) __('Livrée'), 'tone' => 'success']
                : ['label' => (string) __('En transit'), 'tone' => 'info'],
        ];
    }

    /**
     * @param array{shipment: Shipment, order: Order, track: mixed, delivered: bool} $row
     * @return array<string, mixed>
     */
    private function detail(array $row): array
    {
        $p = $this->presenter;
        $order = $row['order'];
        $address = $order->getShippingAddress();
        $items = $order->getAllVisibleItems();
        $first = reset($items) ?: null;

        return [
            'id' => (int) $row['shipment']->getId(),
            'order_id' => (int) $order->getId(),
            'number' => (string) $order->getIncrementId(),
            'product_label' => $first ? $first->getName() . (count($items) > 1 ? ' +' . (count($items) - 1) : '') : null,
            'image_url' => $first ? $p->image($first->getProduct()) : null,
            'details' => [
                $p->line((string) __('Commande'), (string) $order->getIncrementId()),
                $p->line((string) __('N° suivi'), (string) ($row['track']?->getTrackNumber() ?? '—')),
                $p->line((string) __('Transporteur'), (string) ($row['track']?->getTitle() ?? __('Non communiqué'))),
                $p->line((string) __('Destination'), $address ? $address->getPostcode() . ' ' . $address->getCity() . ', ' . $address->getCountryId() : '—'),
                $p->line((string) __('Expédiée le'), $p->date((string) $row['shipment']->getCreatedAt())),
            ],
            'steps' => $p->steps($order),
        ];
    }
}
