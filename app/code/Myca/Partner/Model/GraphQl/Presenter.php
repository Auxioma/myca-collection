<?php

declare(strict_types=1);

namespace Myca\Partner\Model\GraphQl;

use Magento\Catalog\Model\Product;
use Magento\Framework\App\Area;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Magento\Store\Model\App\Emulation;
use Magento\Store\Model\StoreManagerInterface;
use Magento\Sales\Model\Order;
use Myca\Core\ViewModel\OrderProgress;
use Myca\Dropship\ViewModel\PartnerSales;
use Myca\Partner\ViewModel\PartnerSpace;

/**
 * Mise en forme commune des pages partenaire pour le front Next.js : mêmes règles et mêmes libellés que les gabarits
 * Hyvä (Myca_Partner::*.phtml), à partir des mêmes ViewModels (PartnerSpace, PartnerSales, OrderProgress).
 */
class Presenter
{
    private const MODE_LABELS = ['dropship' => 'Dropshipping', 'stock' => 'Achat de stock'];

    public function __construct(
        private readonly PartnerSpace $space,
        private readonly PartnerSales $sales,
        private readonly OrderProgress $progress,
        private readonly TimezoneInterface $timezone,
        private readonly Emulation $emulation,
        private readonly StoreManagerInterface $storeManager
    ) {
    }

    /**
     * Vignette produit (PartnerSpace::getProductImageUrl). Les formats d'image sont déclarés par le thème : la zone
     * graphql n'en a pas, d'où l'émulation de la vitrine le temps de calculer l'URL.
     */
    public function image(Product|int|null $product): ?string
    {
        if ($product === null) {
            return null;
        }
        $this->emulation->startEnvironmentEmulation((int) $this->storeManager->getStore()->getId(), Area::AREA_FRONTEND, true);
        try {
            $url = $this->space->getProductImageUrl($product);
        } finally {
            $this->emulation->stopEnvironmentEmulation();
        }

        return $url !== '' && !str_contains($url, '/placeholder/.') ? $url : null;
    }

    public function space(): PartnerSpace
    {
        return $this->space;
    }

    public function sales(): PartnerSales
    {
        return $this->sales;
    }

    public function progress(): OrderProgress
    {
        return $this->progress;
    }

    /**
     * Date au format de la boutique (moyen : « 4 déc. 2026 », court : « 04/12/2026 »), heure locale.
     */
    public function date(?string $date, int $format = \IntlDateFormatter::MEDIUM): string
    {
        if ($date === null || $date === '') {
            return '';
        }

        return (string) $this->timezone->formatDateTime($date, $format, \IntlDateFormatter::NONE);
    }

    public function price(?float $amount): string
    {
        return $this->space->formatPrice($amount);
    }

    /**
     * @return array{label: string, tone: string}
     */
    public function status(Order $order): array
    {
        return $this->progress->getStatus($order);
    }

    /**
     * @return array{label: string, tone: string}|null
     */
    public function mode(Order $order): ?array
    {
        $mode = $this->sales->getMode($order);
        if ($mode === null) {
            return null;
        }

        return [
            'label' => (string) __(self::MODE_LABELS[$mode] ?? $mode),
            'tone' => $mode === 'dropship' ? 'info' : 'premium',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function kpi(string $icon, string $label, string $value, ?string $detail = null, ?string $url = null, ?int $variation = null): array
    {
        return compact('icon', 'label', 'value', 'detail', 'url', 'variation');
    }

    /**
     * @return array<string, mixed>
     */
    public function line(string $label, string $value, array $options = []): array
    {
        return [
            'label' => $label,
            'value' => $value,
            'icon' => $options['icon'] ?? null,
            'tone' => $options['tone'] ?? null,
            'emphasis' => (bool) ($options['emphasis'] ?? false),
            'separated' => (bool) ($options['separated'] ?? false),
            'variation' => $options['variation'] ?? null,
        ];
    }

    /**
     * @return array{code: string, label: string, icon: string, count: int}
     */
    public function filter(string $code, string $icon, string $label, int $count): array
    {
        return compact('code', 'label', 'icon', 'count');
    }

    public function firstInvoiceId(Order $order): ?int
    {
        $invoice = $order->getInvoiceCollection()->getFirstItem();

        return $invoice && $invoice->getId() ? (int) $invoice->getId() : null;
    }

    /**
     * Ligne de tableau de commande (tableau de bord M16 et liste M19).
     *
     * @return array<string, mixed>
     */
    public function orderRow(Order $order): array
    {
        $items = $order->getAllVisibleItems();
        $first = reset($items) ?: null;
        $qty = array_sum(array_map(static fn ($item) => (float) $item->getQtyOrdered(), $items));
        $tracks = $order->getTracksCollection()->getItems();
        $track = reset($tracks) ?: null;

        return [
            'id' => (int) $order->getId(),
            'number' => (string) $order->getIncrementId(),
            'date' => $this->date((string) $order->getCreatedAt()),
            'recipient' => (string) ($order->getShippingAddress()?->getName() ?? ''),
            'mode' => $this->mode($order),
            'first_item_name' => $first ? (string) $first->getName() : null,
            'first_item_image' => $first ? $this->image($first->getProduct()) : null,
            'products_label' => $first ? $first->getName() . (count($items) > 1 ? ' +' . (count($items) - 1) : '') : '',
            'qty_label' => (string) __('%1 pcs', (float) $qty),
            'amount_excl_tax' => $this->price($this->space->getAmountExclTax($order)),
            'status' => $this->status($order),
            'shipping_label' => $track ? $track->getTitle() . ' – ' . $track->getTrackNumber() : '—',
            'invoice_id' => $this->firstInvoiceId($order),
        ];
    }

    /**
     * Étapes de suivi (Magento_Sales::order/myca-tracking.phtml) : dates réelles uniquement.
     *
     * @return array<int, array{code: string, label: string, done: bool, date: ?string}>
     */
    public function steps(Order $order): array
    {
        $steps = [];
        foreach ($this->progress->getSteps($order) as $code => $step) {
            $steps[] = [
                'code' => $code,
                'label' => $step['label'],
                'done' => $step['done'],
                'date' => $step['date'] ? $this->date((string) $step['date'], \IntlDateFormatter::SHORT) : null,
            ];
        }

        return $steps;
    }

    /**
     * Recherche insensible à la casse dans une liste de textes.
     *
     * @param string[] $haystack
     */
    public function matches(string $query, array $haystack): bool
    {
        return $query === '' || mb_stripos(implode(' ', $haystack), $query) !== false;
    }
}
