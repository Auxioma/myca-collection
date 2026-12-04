<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Framework\Stdlib\DateTime\TimezoneInterface;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\PartnerSales\Model\SalesData;
use Myca\PartnerSales\ViewModel\Margins as MarginsViewModel;

/**
 * Query.mycaPartnerMargins : M21 « Mes marges & ventes » prête à afficher (libellés, montants et pourcentages
 * formatés en PHP, comme margins.phtml / products-table.phtml).
 */
class Margins implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly MarginsViewModel $margins,
        private readonly TimezoneInterface $timezone
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        $m = $this->margins->setPeriod(isset($args['period']) ? (int) $args['period'] : null);
        $period = $m->getPeriod();
        ['current' => $current, 'previous' => $previous] = $m->getSummaries();
        $products = $m->getProducts();
        $pct = static fn (?float $v) => $v === null ? '—' : number_format($v, 1, ',', "\u{202F}") . "\u{00A0}%";
        $rateDiff = $current['rate'] !== null && $previous['rate'] !== null ? round($current['rate'] - $previous['rate'], 1) : null;

        $kpis = [
            ['icon' => 'cart', 'label' => __('Chiffre d’affaires'), 'value' => $m->formatPrice((float) $current['revenue']),
                'detail' => $current['undeclared'] ? __('%1 vente(s) non déclarée(s)', $current['undeclared']) : __('déclaré par la boutique'),
                'variation' => $m->variation((float) $current['revenue'], (float) $previous['revenue'])],
            ['icon' => 'coins', 'label' => __('Marge brute estimée'), 'value' => $m->formatPrice((float) $current['margin']),
                'detail' => __('après prix MYCA et frais de port'), 'variation' => $m->variation((float) $current['margin'], (float) $previous['margin'])],
            ['icon' => 'percent', 'label' => __('Taux de marge'), 'value' => $pct($current['rate']),
                'detail' => $rateDiff === null ? null : ($rateDiff >= 0 ? '+' : '−') . number_format(abs($rateDiff), 1, ',', '') . "\u{00A0}pts",
                'variation' => null],
            ['icon' => 'box', 'label' => __('Ventes (quantités)'), 'value' => __('%1 pcs', (float) $current['qty']), 'detail' => null,
                'variation' => $m->variation((float) $current['qty'], (float) $previous['qty'])],
            ['icon' => 'tag', 'label' => __('Panier moyen'), 'value' => $m->formatPrice($current['basket']), 'detail' => null,
                'variation' => $m->variation($current['basket'], $previous['basket'])],
        ];
        foreach ($kpis as &$kpi) {
            $kpi = array_map(static fn ($v) => $v instanceof \Magento\Framework\Phrase ? (string) $v : $v, $kpi);
        }
        unset($kpi);

        // Courbe du CA mensuel (7 mois) : axe arrondi comme dans le gabarit Hyvä.
        $monthly = $m->getMonthly();
        $max = max(1.0, ...array_values($monthly));
        $step = 10 ** (int) floor(log10($max));
        $axisMax = ceil($max / $step) * $step;
        $formatter = new \IntlDateFormatter('fr_FR', \IntlDateFormatter::NONE, \IntlDateFormatter::NONE, null, null, 'MMM yyyy');
        $months = [];
        foreach ($monthly as $month => $amount) {
            $label = (string) $formatter->format(strtotime($month . '-01'));
            $months[] = ['month' => $month, 'label' => $label, 'short_label' => (string) strtok($label, ' '),
                'amount' => (float) $amount, 'amount_formatted' => $m->formatPrice((float) $amount)];
        }

        $top = array_slice($products, 0, 5);
        $shares = [];
        if ($current['revenue'] > 0) {
            foreach ($top as $product) {
                $share = $product['revenue'] / $current['revenue'] * 100;
                $shares[] = ['name' => $product['name'], 'percent' => round($share, 1), 'label' => $pct($share)];
            }
        }
        $rates = array_map(static fn (array $p) => [
            'name' => $p['name'],
            'percent' => round(max(0.0, min(100.0, (float) $p['rate'])), 1),
            'label' => $pct($p['rate']),
            'negative' => (float) $p['rate'] < 0,
        ], $top);

        $rows = [];
        foreach ($products as $rank => $product) {
            $rows[] = [
                'rank' => $rank + 1,
                'name' => (string) $product['name'],
                'qty' => (string) __('%1 pcs', (float) $product['qty']),
                'unit_sale' => $m->formatPrice($product['unit_sale']),
                'unit_cost' => $m->formatPrice($product['unit_cost']),
                'margin' => $m->formatPrice((float) $product['margin']),
                'rate' => $product['rate'] === null ? '—' : number_format((float) $product['rate'], 1, ',', '') . "\u{00A0}%",
                'rate_positive' => (float) $product['rate'] >= 0,
            ];
        }

        $orders = [];
        foreach ($m->getPeriodOrders() as $order) {
            $orders[] = [
                'order_id' => $order['order_id'],
                'increment_id' => $order['increment_id'],
                'date' => (string) $this->timezone->formatDateTime(date('Y-m-d H:i:s', $order['time']), \IntlDateFormatter::MEDIUM, \IntlDateFormatter::NONE, 'fr_FR'),
                'qty' => (string) __('%1 pcs', $order['qty']),
                'cost' => $m->formatPrice($order['cost']),
                'sale' => $m->formatPrice($order['sale']),
                'source' => $order['source'],
                'source_label' => $m->getSourceLabel($order['source']),
                'declared_value' => $order['source'] === SalesData::SOURCE_ORDER ? number_format((float) $order['sale'], 2, ',', '') : '',
            ];
        }

        $prices = $m->getPrices();
        $models = [];
        foreach ($m->getModels() as $productId => $name) {
            $models[] = ['product_id' => $productId, 'name' => $name,
                'price' => isset($prices[$productId]) ? number_format($prices[$productId], 2, ',', '') : ''];
        }

        $profitability = $current['profitability'];

        return [
            'period' => $period,
            'period_label' => (string) __(MarginsViewModel::PERIODS[$period]),
            'periods' => array_map(
                static fn (int $days, string $label) => ['value' => $days, 'label' => (string) __($label)],
                array_keys(MarginsViewModel::PERIODS),
                array_values(MarginsViewModel::PERIODS)
            ),
            'kpis' => $kpis,
            'chart' => [
                'axis_max' => (float) $axisMax,
                'axis_labels' => array_map(static fn (float $r) => number_format($axisMax * $r, 0, ',', "\u{202F}") . "\u{00A0}€", [0.0, 0.5, 1.0]),
                'months' => $months,
            ],
            'shares' => $shares,
            'rates' => $rates,
            'products' => $rows,
            'profitability' => [
                'margin_per_item' => $m->formatPrice($current['margin_per_item']),
                'cost' => $m->formatPrice((float) $current['cost']),
                'margin' => $m->formatPrice((float) $current['margin']),
                'rate' => $profitability === null ? '—' : ($profitability >= 0 ? '+' : '−') . number_format(abs((float) $profitability), 1, ',', '') . "\u{00A0}%",
                'positive' => (float) $profitability >= 0,
            ],
            'orders' => $orders,
            'models' => $models,
            'is_owner' => $m->isOwner(),
            'public_fallback' => $m->isPublicFallback(),
        ];
    }
}
