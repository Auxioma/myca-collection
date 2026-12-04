<?php

declare(strict_types=1);

namespace Myca\Partner\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Sales\Model\Order\Invoice;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\Partner\Model\GraphQl\Presenter;

/**
 * Query.mycaPartnerInvoices (M22, invoices.phtml) : factures émises par MYCA à la boutique (hors annulées),
 * filtres réglées / en attente, recherche, détail de la facture choisie.
 */
class Invoices implements ResolverInterface
{
    private const FILTERS = ['toutes' => ['file', 'Toutes les factures'], 'reglees' => ['check-circle', 'Réglées'], 'attente' => ['clock', 'En attente']];

    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Presenter $presenter
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        $p = $this->presenter;

        $invoices = array_values(array_filter(
            $p->space()->getInvoices(),
            static fn (Invoice $invoice) => (int) $invoice->getState() !== Invoice::STATE_CANCELED
        ));
        $isPaid = static fn (Invoice $invoice) => (int) $invoice->getState() === Invoice::STATE_PAID;
        $status = (string) ($args['status'] ?? 'toutes');
        $status = isset(self::FILTERS[$status]) ? $status : 'toutes';
        $query = trim((string) ($args['search'] ?? ''));
        $matches = static function (Invoice $invoice, string $filter) use ($isPaid, $query, $p): bool {
            if (($filter === 'reglees' && !$isPaid($invoice)) || ($filter === 'attente' && $isPaid($invoice))) {
                return false;
            }

            return $p->matches($query, [(string) $invoice->getIncrementId(), (string) $invoice->getOrder()->getIncrementId()]);
        };
        $visible = array_values(array_filter($invoices, static fn (Invoice $invoice) => $matches($invoice, $status)));
        $selected = $visible[0] ?? null;
        foreach ($visible as $invoice) {
            if ((int) $invoice->getId() === (int) ($args['selected'] ?? 0)) {
                $selected = $invoice;
            }
        }

        $exclTax = static fn (Invoice $invoice) => (float) $invoice->getGrandTotal() - (float) $invoice->getTaxAmount();
        $sum = static fn (array $list, callable $amount) => (float) array_sum(array_map($amount, $list));
        $paid = array_filter($invoices, $isPaid);
        $open = array_filter($invoices, static fn (Invoice $invoice) => !$isPaid($invoice));
        $badge = static fn (Invoice $invoice) => $isPaid($invoice)
            ? ['label' => (string) __('Réglée'), 'tone' => 'success']
            : ['label' => (string) __('En attente'), 'tone' => 'warning'];

        $filters = [];
        foreach (self::FILTERS as $code => [$icon, $label]) {
            $filters[] = $p->filter($code, $icon, (string) __($label), count(array_filter($invoices, static fn (Invoice $invoice) => $matches($invoice, $code))));
        }

        return [
            'status' => $status,
            'search' => $query,
            'kpis' => [
                $p->kpi('file', (string) __('Total facturé (HT)'), $p->price($sum($invoices, $exclTax))),
                $p->kpi('check-circle', (string) __('Total réglé (TTC)'), $p->price($sum($paid, static fn (Invoice $i) => (float) $i->getGrandTotal()))),
                $p->kpi('clock', (string) __('En attente (TTC)'), $p->price($sum($open, static fn (Invoice $i) => (float) $i->getGrandTotal()))),
                $p->kpi('layers', (string) __('Nombre de factures'), (string) count($invoices)),
            ],
            'filters' => $filters,
            'invoices' => array_map(static fn (Invoice $invoice) => [
                'id' => (int) $invoice->getId(),
                'number' => (string) $invoice->getIncrementId(),
                'date' => $p->date((string) $invoice->getCreatedAt()),
                'order_label' => (string) __('Commande %1', $invoice->getOrder()->getIncrementId()),
                'amount_excl_tax' => $p->price($exclTax($invoice)),
                'tax' => $p->price((float) $invoice->getTaxAmount()),
                'total' => $p->price((float) $invoice->getGrandTotal()),
                'status' => $badge($invoice),
            ], $visible),
            'selected' => $selected ? [
                'id' => (int) $selected->getId(),
                'number' => (string) $selected->getIncrementId(),
                'order_id' => (int) $selected->getOrderId(),
                'status' => $badge($selected),
                'items' => $this->items($selected),
                'summary' => [
                    $p->line((string) __('N° commande'), (string) $selected->getOrder()->getIncrementId()),
                    $p->line((string) __('Date de facture'), $p->date((string) $selected->getCreatedAt())),
                    $p->line((string) __('Livraison HT'), $p->price((float) $selected->getShippingAmount())),
                    $p->line((string) __('Total HT'), $p->price($exclTax($selected))),
                    $p->line((string) __('TVA'), $p->price((float) $selected->getTaxAmount())),
                    $p->line((string) __('Total TTC'), $p->price((float) $selected->getGrandTotal()), ['emphasis' => true]),
                ],
            ] : null,
        ];
    }

    /**
     * Lignes parentes de la facture (les variantes d'un configurable ne sont pas répétées).
     *
     * @return array<int, array<string, string>>
     */
    private function items(Invoice $invoice): array
    {
        $items = [];
        foreach ($invoice->getAllItems() as $item) {
            if ($item->getOrderItem()?->getParentItemId()) {
                continue;
            }
            $items[] = [
                'name' => (string) $item->getName(),
                'sku' => (string) $item->getSku(),
                'qty' => (string) (float) $item->getQty(),
                'price' => $this->presenter->price((float) $item->getPrice()),
                'row_total' => $this->presenter->price((float) $item->getRowTotal()),
            ];
        }

        return $items;
    }
}
